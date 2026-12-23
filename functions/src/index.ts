/**
 * 우리둘 서버 함수
 * - 커플 연결: createCouple / joinCouple / leaveCouple (보안상 클라이언트가 직접 못 하는 일)
 * - 파트너 알림: 일정 등록, 장보기 추가, 띵동! 제안·확정
 * - 매시간: 띵동! 기한 만료, 사용자 현지 오전 9시에 기념일·회식·예정일 알림
 */
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import * as logger from 'firebase-functions/logger';

initializeApp();
const db = getFirestore();
// Firestore를 nam5(미국 멀티 리전)에 만들었으므로 함수도 짝이 되는 us-central1에 둬요.
// Firestore 트리거는 데이터베이스와 같은 지역이어야 배포돼요.
setGlobalOptions({ region: 'us-central1', maxInstances: 10 });

const DEFAULT_TZ = 'Asia/Seoul';

/* ---------------- 공통 ---------------- */

interface UserDoc {
  name?: string;
  coupleId?: string | null;
  pushToken?: string | null;
  quietStart?: number;
  quietEnd?: number;
  timeZone?: string;
  cycleShare?: string;
}

async function getUser(uid: string): Promise<UserDoc | null> {
  const snap = await db.doc(`users/${uid}`).get();
  return snap.exists ? (snap.data() as UserDoc) : null;
}

async function membersOf(coupleId: string): Promise<string[]> {
  const snap = await db.doc(`couples/${coupleId}`).get();
  return (snap.data()?.members as string[]) ?? [];
}

function partnerOf(members: string[], uid: string): string | null {
  return members.find((m) => m !== uid) ?? null;
}

function localHour(tz: string, date = new Date()): number {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(date));
}

function localYmd(tz: string, date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function inQuietHours(u: UserDoc): boolean {
  const start = u.quietStart ?? 23;
  const end = u.quietEnd ?? 7;
  const h = localHour(u.timeZone || DEFAULT_TZ);
  return start > end ? h >= start || h < end : h >= start && h < end;
}

/** Expo 푸시 발송. important=true면 방해 금지 시간에도 보내요 (기념일 당일 등) */
async function push(uid: string, title: string, body: string, data: Record<string, string> = {}, important = false) {
  const u = await getUser(uid);
  if (!u?.pushToken) return;
  if (!important && inQuietHours(u)) {
    logger.info('quiet hours, skipped', { uid, title });
    return;
  }
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ to: u.pushToken, title, body, data, sound: 'default' }),
  });
  if (!res.ok) logger.warn('expo push failed', { status: res.status, text: await res.text() });
}

const nameOf = async (uid: string) => (await getUser(uid))?.name ?? '파트너';

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
function dayLabel(ymd: string, tz: string): string {
  const today = localYmd(tz);
  if (ymd === today) return '오늘';
  const [y, m, d] = ymd.split('-').map(Number);
  const dow = WEEK[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${m}월 ${d}일 ${dow}요일`;
}

/* ---------------- 커플 연결 ---------------- */

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 헷갈리는 O/0, I/1 제외
function randomCode(): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}

// 앱에서 부를 수 있게 공개 호출을 허용해요 (로그인 여부는 함수 안에서 확인)
export const createCouple = onCall({ invoker: 'public' }, async (req) => {
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  const me = await getUser(uid);
  if (me?.coupleId) throw new HttpsError('failed-precondition', '이미 연결되어 있어요.');

  // 이미 만든 초대가 있으면 그대로 돌려줘요
  const existing = await db.collection('invites').where('createdBy', '==', uid).limit(1).get();
  if (!existing.empty) {
    const inv = existing.docs[0];
    return { code: inv.id, coupleId: inv.get('coupleId') as string };
  }

  let code = randomCode();
  for (let i = 0; i < 5 && (await db.doc(`invites/${code}`).get()).exists; i++) code = randomCode();

  const coupleRef = db.collection('couples').doc();
  const batch = db.batch();
  batch.set(coupleRef, {
    members: [uid],
    names: { [uid]: me?.name ?? '' },
    inviteCode: code,
    createdAt: FieldValue.serverTimestamp(),
  });
  batch.set(db.doc(`invites/${code}`), { coupleId: coupleRef.id, createdBy: uid, createdAt: FieldValue.serverTimestamp() });
  await batch.commit();
  return { code, coupleId: coupleRef.id };
});

export const joinCouple = onCall<{ code?: string }>({ invoker: 'public' }, async (req) => {
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  const code = String(req.data?.code ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) throw new HttpsError('invalid-argument', '코드 형식이 맞지 않아요.');

  return db.runTransaction(async (tx) => {
    const invRef = db.doc(`invites/${code}`);
    const inv = await tx.get(invRef);
    if (!inv.exists) throw new HttpsError('not-found', '없는 코드예요.');
    const { coupleId, createdBy } = inv.data() as { coupleId: string; createdBy: string };
    if (createdBy === uid) throw new HttpsError('failed-precondition', '내가 만든 코드예요. 파트너에게 보내 주세요.');

    const coupleRef = db.doc(`couples/${coupleId}`);
    const couple = await tx.get(coupleRef);
    const members = (couple.get('members') as string[]) ?? [];
    if (members.length !== 1) throw new HttpsError('failed-precondition', '이미 연결된 코드예요.');

    const meRef = db.doc(`users/${uid}`);
    const me = await tx.get(meRef);
    if (me.get('coupleId')) throw new HttpsError('failed-precondition', '이미 다른 사람과 연결되어 있어요.');

    tx.update(coupleRef, { members: [createdBy, uid], [`names.${uid}`]: me.get('name') ?? '' });
    tx.update(meRef, { coupleId });
    tx.update(db.doc(`users/${createdBy}`), { coupleId });
    tx.delete(invRef);
    return { coupleId };
  });
});

/** 연결 해제: 두 사람 모두 공유 공간에서 빠지고, 30일 뒤 정리 대상이 돼요 */
export const leaveCouple = onCall({ invoker: 'public' }, async (req) => {
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  const me = await getUser(uid);
  const coupleId = me?.coupleId;
  if (!coupleId) return { ok: true };
  const members = await membersOf(coupleId);
  const batch = db.batch();
  batch.update(db.doc(`couples/${coupleId}`), {
    members: [],
    formerMembers: members,
    dissolvedAt: FieldValue.serverTimestamp(),
    purgeAfter: Timestamp.fromMillis(Date.now() + 30 * 86400000),
  });
  members.forEach((m) => batch.update(db.doc(`users/${m}`), { coupleId: null }));
  await batch.commit();
  return { ok: true };
});

/**
 * 회원 탈퇴 (App Store 심사 기준: 앱 안에서 계정 삭제 가능해야 함)
 * - 내 프로필, 생리 기록, 내가 만든 초대 코드를 지우고 로그인 계정도 삭제해요.
 * - 커플이 연결돼 있었다면 연결을 해제하고, 공유 데이터는 30일 뒤 정리 대상이 돼요.
 */
export const deleteAccount = onCall({ invoker: 'public' }, async (req) => {
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', '로그인이 필요해요.');
  const me = await getUser(uid);

  if (me?.coupleId) {
    const coupleRef = db.doc(`couples/${me.coupleId}`);
    const members = await membersOf(me.coupleId);
    const batch = db.batch();
    batch.update(coupleRef, {
      members: [],
      formerMembers: members,
      dissolvedAt: FieldValue.serverTimestamp(),
      purgeAfter: Timestamp.fromMillis(Date.now() + 30 * 86400000),
    });
    members.filter((m) => m !== uid).forEach((m) => batch.update(db.doc(`users/${m}`), { coupleId: null }));
    batch.delete(db.doc(`couples/${me.coupleId}/cycleShare/${uid}`));
    await batch.commit();
  }

  const invites = await db.collection('invites').where('createdBy', '==', uid).get();
  await Promise.all(invites.docs.map(async (inv) => {
    const coupleId = inv.get('coupleId') as string;
    await db.doc(`couples/${coupleId}`).delete().catch(() => undefined); // 아직 아무도 안 들어온 빈 커플 공간
    await inv.ref.delete();
  }));

  await db.recursiveDelete(db.doc(`users/${uid}`)); // 프로필 + 생리 기록
  await getAuth().deleteUser(uid);
  return { ok: true };
});

/** 매일: 연결 해제 후 30일이 지난 커플 공간 완전 삭제 */
export const purgeDissolved = onSchedule({ schedule: 'every day 04:00', timeZone: DEFAULT_TZ }, async () => {
  const old = await db.collection('couples').where('purgeAfter', '<', Timestamp.now()).get();
  for (const c of old.docs) await db.recursiveDelete(c.ref);
  logger.info('purged couples', { count: old.size });
});

/* ---------------- 파트너 알림 ---------------- */

export const onEventCreated = onDocumentCreated('couples/{coupleId}/events/{eventId}', async (event) => {
  const e = event.data?.data();
  if (!e || e.visibility !== 'shared' || e.category === '데이트') return; // 데이트는 띵동! 확정 알림으로 대신
  const members = await membersOf(event.params.coupleId);
  const to = partnerOf(members, e.authorId);
  if (!to) return;
  const author = await nameOf(e.authorId);
  const tz = (await getUser(to))?.timeZone || DEFAULT_TZ;
  const when = `${dayLabel(e.date, tz)}${e.startTime && Number(e.startTime.slice(0, 2)) >= 17 ? ' 저녁' : ''}`;
  await push(to, '새 일정', `${author}님이 ${when} '${e.category}' 일정을 등록했어요`, { screen: 'calendar', date: e.date });
});

export const onItemCreated = onDocumentCreated('couples/{coupleId}/items/{itemId}', async (event) => {
  const item = event.data?.data();
  if (!item) return;
  const { coupleId } = event.params;
  // 5분 안에 같은 사람이 여러 개 추가하면 첫 알림 한 번만 보내요
  const stateRef = db.doc(`couples/${coupleId}/meta/notify`);
  const shouldSend = await db.runTransaction(async (tx) => {
    const s = await tx.get(stateRef);
    const last = s.get(`items_${item.authorId}`) as Timestamp | undefined;
    if (last && Date.now() - last.toMillis() < 5 * 60000) return false;
    tx.set(stateRef, { [`items_${item.authorId}`]: Timestamp.now() }, { merge: true });
    return true;
  });
  if (!shouldSend) return;
  const members = await membersOf(coupleId);
  const to = partnerOf(members, item.authorId);
  if (!to) return;
  const list = (await db.doc(`couples/${coupleId}/lists/${item.listId}`).get()).get('name') ?? '장보기';
  await push(to, '장보기', `${await nameOf(item.authorId)}님이 '${list}'에 ${item.name}을(를) 추가했어요`, { screen: 'shopping' });
});

const VERB: Record<string, string> = { 영화: '영화 보자', 맛집: '맛집 가자', 산책: '산책하자', 전시: '전시 보러 가자', 집콕: '집콕하자' };

export const onProposalCreated = onDocumentCreated('couples/{coupleId}/proposals/{id}', async (event) => {
  const p = event.data?.data();
  if (!p) return;
  const members = await membersOf(event.params.coupleId);
  const to = partnerOf(members, p.proposerId);
  if (!to) return;
  const opts = (p.options as string[]).map((o, i) => `${i + 1}. ${o}`).join(' ');
  const verb = VERB[p.category] ?? `${p.category} 하자`;
  await push(to, '띵동!', `${await nameOf(p.proposerId)}님이 ${p.whenLabel} ${verb}고 해요! ${opts} 골라주세요!`, { screen: 'home' });
});

export const onProposalUpdated = onDocumentUpdated('couples/{coupleId}/proposals/{id}', async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after || before.status === after.status) return;
  const members = await membersOf(event.params.coupleId);
  const chooser = partnerOf(members, after.proposerId);
  if (!chooser) return;
  const name = await nameOf(chooser);
  if (after.status === 'chosen') {
    await push(after.proposerId, '띵동! 확정', `${name}님이 '${after.options[after.chosenIndex]}'을(를) 골랐어요. 캘린더에 등록했어요`, { screen: 'calendar', date: after.date });
  } else if (after.status === 'countered') {
    await push(after.proposerId, '띵동!', `${name}님이 다른 걸 하고 싶대요. 데이트 탭에서 확인해 보세요`, { screen: 'dates' });
  }
});

/* ---------------- 매시간 작업 ---------------- */

function daysBetween(fromYmd: string, toYmd: string): number {
  const a = Date.UTC(...(fromYmd.split('-').map(Number).map((n, i) => (i === 1 ? n - 1 : n)) as [number, number, number]));
  const b = Date.UTC(...(toYmd.split('-').map(Number).map((n, i) => (i === 1 ? n - 1 : n)) as [number, number, number]));
  return Math.round((b - a) / 86400000);
}

function nextOccurrence(date: string, yearly: boolean, todayYmd: string): string {
  if (!yearly) return date;
  const [ty] = todayYmd.split('-').map(Number);
  const md = date.slice(5);
  const thisYear = `${ty}-${md}`;
  return thisYear >= todayYmd ? thisYear : `${ty + 1}-${md}`;
}

export const hourly = onSchedule({ schedule: 'every 60 minutes', timeZone: DEFAULT_TZ }, async () => {
  // 1) 기한 지난 띵동! 만료
  const nowIso = new Date().toISOString();
  const expired = await db.collectionGroup('proposals').where('status', '==', 'pending').where('deadline', '<', nowIso).get();
  await Promise.all(expired.docs.map((d) => d.ref.update({ status: 'expired' })));

  // 2) 현지 시각 오전 9시인 사용자에게 오늘의 알림
  const couples = await db.collection('couples').get(); // 연결된 커플만 아래에서 걸러요 (소규모 MVP 기준)
  for (const c of couples.docs) {
    const members = (c.get('members') as string[]) ?? [];
    if (members.length !== 2) continue;
    const users = await Promise.all(members.map(async (uid) => ({ uid, doc: await getUser(uid) })));

    for (const { uid, doc } of users) {
      const tz = doc?.timeZone || DEFAULT_TZ;
      if (localHour(tz) !== 9) continue;
      const today = localYmd(tz);
      const partner = partnerOf(members, uid)!;
      const partnerName = users.find((u) => u.uid === partner)?.doc?.name ?? '파트너';

      // 기념일 (몰래 준비는 대상자에게 안 보냄)
      const annivs = await c.ref.collection('anniversaries').get();
      const all = annivs.docs.map((d) => d.data() as { name: string; date: string; yearly: boolean; remindDays: number[]; hiddenFrom: string });
      const wedding = c.get('weddingDate') as string | undefined;
      if (wedding) all.push({ name: '결혼기념일', date: wedding, yearly: true, remindDays: [30, 7, 1, 0], hiddenFrom: '' });
      for (const a of all) {
        if (a.hiddenFrom === uid) continue;
        const left = daysBetween(today, nextOccurrence(a.date, a.yearly, today));
        if (!a.remindDays?.includes(left)) continue;
        const secret = a.hiddenFrom ? ' 선물 준비하셨나요?' : '';
        await push(uid, '기념일', left === 0 ? `오늘은 ${a.name}이에요!${secret}` : `${a.name}까지 ${left}일 남았어요.${secret}`, { screen: 'anniversaries' }, left === 0);
      }

      // 파트너의 오늘 회식·야근
      const todays = await c.ref.collection('events').where('date', '==', today).where('authorId', '==', partner).where('visibility', '==', 'shared').get();
      for (const e of todays.docs) {
        const ev = e.data();
        if (ev.category !== '회식' && ev.category !== '야근') continue;
        await push(uid, '오늘 일정', `오늘 ${partnerName}님 ${ev.category} 날이에요.${ev.returnAt ? ` ${ev.returnAt}쯤 귀가 예정이에요` : ''}`, { screen: 'calendar' });
      }

      // 파트너가 공유한 생리 예정일 3일 전
      const cyc = await c.ref.collection('cycleShare').doc(partner).get();
      if (cyc.exists && daysBetween(today, cyc.get('nextStart')) === 3) {
        await push(uid, '우리둘', `${partnerName}님 예정일이 3일 남았어요. 따뜻한 차 한 잔 어떨까요?`, { screen: 'calendar' });
      }
    }
  }
});
