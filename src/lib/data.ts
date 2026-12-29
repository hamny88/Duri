import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  QueryConstraint,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { addDays, predictCycle, today } from './dates';
import type { Anniversary, CalendarEvent, CycleShare, DateProposal, SharedCycle, ShoppingItem, ShoppingList } from './types';

const col = (coupleId: string, name: string) => collection(db, 'couples', coupleId, name);

function useCollection<T>(coupleId: string, name: string, constraints: QueryConstraint[], deps: unknown[]): { data: T[]; loading: boolean } {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!coupleId) return;
    setLoading(true);
    return onSnapshot(
      query(col(coupleId, name), ...constraints),
      (snap) => {
        setData(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T));
        setLoading(false);
      },
      (err) => {
        console.warn(`[${name}]`, err);
        setLoading(false);
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coupleId, ...deps]);
  return { data, loading };
}

/* ---------- 일정 ---------- */

/** 기간 안의 일정. 보안 규칙상 '같이 보기' 일정과 '내 나만 보기' 일정을 따로 구독해 합쳐요 */
export function useEvents(coupleId: string, uid: string, from: string, to: string) {
  const range = [where('date', '>=', from), where('date', '<=', to), orderBy('date')];
  const shared = useCollection<CalendarEvent>(coupleId, 'events', [where('visibility', '==', 'shared'), ...range], [from, to]);
  const mine = useCollection<CalendarEvent>(coupleId, 'events', [where('authorId', '==', uid), where('visibility', '==', 'private'), ...range], [from, to, uid]);
  const data = [...shared.data, ...mine.data].sort((a, b) => (a.date + (a.startTime ?? '')).localeCompare(b.date + (b.startTime ?? '')));
  return { data, loading: shared.loading || mine.loading };
}

export async function addEvent(coupleId: string, e: Omit<CalendarEvent, 'id' | 'createdAt' | 'reactions'>) {
  await addDoc(col(coupleId, 'events'), { ...e, reactions: {}, createdAt: serverTimestamp() });
}

export async function reactToEvent(coupleId: string, eventId: string, uid: string, type: 'seen' | 'like', text?: string) {
  await updateDoc(doc(db, 'couples', coupleId, 'events', eventId), { [`reactions.${uid}`]: { type, text: text ?? '' } });
}

export async function deleteEvent(coupleId: string, eventId: string) {
  await deleteDoc(doc(db, 'couples', coupleId, 'events', eventId));
}

/* ---------- 장보기 ---------- */

export function useLists(coupleId: string) {
  return useCollection<ShoppingList>(coupleId, 'lists', [orderBy('order')], []);
}

export function useItems(coupleId: string, listId: string | null) {
  return useCollection<ShoppingItem>(coupleId, 'items', listId ? [where('listId', '==', listId), orderBy('createdAt')] : [orderBy('createdAt')], [listId]);
}

/**
 * 기본 목록을 보장해요. 홈과 장보기 탭이 동시에 불러도 하나만 생기도록 고정 ID('default')를 써요.
 * 예전 버전에서 같은 이름 목록이 두 개 생겼다면, 항목을 하나로 모으고 나머지를 지워요.
 */
export async function ensureDefaultList(coupleId: string): Promise<void> {
  const snap = await getDocs(col(coupleId, 'lists'));
  if (snap.empty) {
    await setDoc(doc(db, 'couples', coupleId, 'lists', 'default'), { name: '이번 주 장보기', order: 0 });
    return;
  }
  const byName = new Map<string, string[]>();
  snap.docs.forEach((d) => byName.set(d.get('name'), [...(byName.get(d.get('name')) ?? []), d.id]));
  for (const ids of byName.values()) {
    if (ids.length < 2) continue;
    // 두 기기가 같은 결과를 내도록 정렬해서 첫 번째를 남겨요
    const [keep, ...dupes] = [...ids].sort();
    for (const id of dupes) {
      const items = await getDocs(query(col(coupleId, 'items'), where('listId', '==', id)));
      await Promise.all(items.docs.map((it) => updateDoc(it.ref, { listId: keep })));
      await deleteDoc(doc(db, 'couples', coupleId, 'lists', id));
    }
  }
}

export async function addList(coupleId: string, name: string, order: number) {
  await addDoc(col(coupleId, 'lists'), { name, order });
}

export async function addItem(coupleId: string, listId: string, name: string, authorId: string, note = '') {
  await addDoc(col(coupleId, 'items'), { listId, name, note, authorId, done: false, votes: {}, createdAt: serverTimestamp() });
}

export async function toggleItem(coupleId: string, item: ShoppingItem) {
  await updateDoc(doc(db, 'couples', coupleId, 'items', item.id), { done: !item.done });
}

/** 👍(1) / 👎(-1). 같은 걸 다시 누르면 취소 */
export async function voteItem(coupleId: string, item: ShoppingItem, uid: string, value: 1 | -1) {
  const current = item.votes?.[uid];
  await updateDoc(doc(db, 'couples', coupleId, 'items', item.id), {
    [`votes.${uid}`]: current === value ? deleteField() : value,
  });
}

export async function deleteItem(coupleId: string, itemId: string) {
  await deleteDoc(doc(db, 'couples', coupleId, 'items', itemId));
}

/** 내 투표 → 이모지 (홈 미리보기 표시용). 파트너 투표가 있으면 그걸 우선 보여줘요 */
export function voteEmoji(item: ShoppingItem, partnerId: string | null, uid: string): string {
  const v = (partnerId && item.votes?.[partnerId]) || item.votes?.[uid];
  return v === 1 ? '👍' : v === -1 ? '👎' : '';
}

/* ---------- 띵동! (데이트 제안) ---------- */

export function useProposals(coupleId: string) {
  return useCollection<DateProposal>(coupleId, 'proposals', [orderBy('createdAt', 'desc'), limit(30)], []);
}

export async function sendProposal(coupleId: string, p: Omit<DateProposal, 'id' | 'createdAt' | 'status' | 'chosenIndex'>) {
  await addDoc(col(coupleId, 'proposals'), { ...p, status: 'pending', createdAt: serverTimestamp() });
}

/** 선택지를 고르면 확정 + 공유 캘린더에 데이트 일정 자동 등록 */
export async function chooseOption(coupleId: string, p: DateProposal, index: number) {
  await updateDoc(doc(db, 'couples', coupleId, 'proposals', p.id), { status: 'chosen', chosenIndex: index });
  await addEvent(coupleId, {
    authorId: p.proposerId,
    title: `${p.category} · ${p.options[index]}`,
    category: '데이트',
    date: p.date,
    visibility: 'shared',
  });
}

export async function counterPropose(coupleId: string, p: DateProposal) {
  await updateDoc(doc(db, 'couples', coupleId, 'proposals', p.id), { status: 'countered' });
}

/* ---------- 기념일 ---------- */

/** 몰래 준비 중인 기념일은 대상자에게 안 보이도록 쿼리 단계에서 걸러요 (보안 규칙과 짝) */
export function useAnniversaries(coupleId: string, uid: string) {
  return useCollection<Anniversary>(coupleId, 'anniversaries', [where('hiddenFrom', '!=', uid)], [uid]);
}

export async function addAnniversary(coupleId: string, a: Omit<Anniversary, 'id'>) {
  await addDoc(col(coupleId, 'anniversaries'), a);
}

export async function deleteAnniversary(coupleId: string, id: string) {
  await deleteDoc(doc(db, 'couples', coupleId, 'anniversaries', id));
}

/* ---------- 생리 주기 (기록은 본인만, 공유는 선택) ---------- */

export function useMyCycles(uid: string) {
  const [data, setData] = useState<{ id: string; start: string; end?: string }[]>([]);
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(query(collection(db, 'users', uid, 'cycles'), orderBy('start', 'desc'), limit(12)), (snap) =>
      setData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as { start: string; end?: string }) }))),
    );
  }, [uid]);
  return data;
}

export async function addCycle(uid: string, start: string, end?: string) {
  await addDoc(collection(db, 'users', uid, 'cycles'), { start, end: end ?? null });
}

/** 공유 수준에 맞춰 커플 공간의 공유 문서를 쓰거나 지움 */
export async function syncCycleShare(
  coupleId: string,
  uid: string,
  level: CycleShare,
  cycles: { start: string; end?: string }[],
  memo = '',
) {
  const ref = doc(db, 'couples', coupleId, 'cycleShare', uid);
  if (level === 'none' || !cycles.length) {
    await deleteDoc(ref).catch(() => undefined);
    return;
  }
  const lengths = cycles.filter((c) => c.end).map((c) => Math.max(1, Math.round((+new Date(c.end!) - +new Date(c.start)) / 86400000) + 1));
  const pred = predictCycle(cycles.map((c) => c.start), lengths);
  if (!pred) return;
  const data: Omit<SharedCycle, 'uid'> = { level, ...pred, ...(level === 'detail' ? { memo } : {}) };
  await setDoc(ref, data);
}

export function useSharedCycles(coupleId: string) {
  return useCollection<SharedCycle & { id: string }>(coupleId, 'cycleShare', [], []);
}

/** 기간이 겹치는지 (달력 '그날' 점선용) */
export function inRange(date: string, start: string, end: string) {
  return date >= start && date <= end;
}

export const thisWeek = () => ({ from: today(), to: addDays(today(), 6) });
