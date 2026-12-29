import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Card, CheckBox, Divider, Empty, RoundButton, Screen, SectionTitle, Tag, Txt } from '@/components/ui';
import { Basket, Couple, Heart, Sun } from '@/components/Doodles';
import { DingdongCard, DingdongWaitingCard } from '@/components/DingdongCard';
import { useCouple } from '@/lib/session';
import {
  chooseOption,
  ensureDefaultList,
  toggleItem,
  useAnniversaries,
  useEvents,
  useItems,
  useLists,
  useProposals,
  voteEmoji,
} from '@/lib/data';
import { dDayLabel, daysTogether, koreanDate, nextOccurrence, today } from '@/lib/dates';
import { categoryColor, colors } from '@/theme';

export default function Home() {
  const router = useRouter();
  const { uid, coupleId, couple, myName, partnerId, partnerName } = useCouple();
  const t = today();

  const events = useEvents(coupleId, uid, t, t).data;
  const proposals = useProposals(coupleId).data;
  const lists = useLists(coupleId).data;
  const firstList = lists[0]?.id ?? null;
  const items = useItems(coupleId, firstList).data;
  const annivs = useAnniversaries(coupleId, uid).data;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (coupleId) ensureDefaultList(coupleId).catch(() => undefined);
  }, [coupleId]);

  // 내가 답해야 하는 띵동 (파트너가 보낸, 아직 대기 중, 기한 안)
  // 대기 중이고 기한이 남은 띵동만, 먼저 온 순서로 (proposals는 최신순이라 뒤집어요)
  const now = new Date();
  const live = proposals.filter((p) => p.status === 'pending' && new Date(p.deadline) > now).slice().reverse();
  const incomingAll = live.filter((p) => p.proposerId !== uid);
  const outgoingAll = live.filter((p) => p.proposerId === uid);
  const incoming = incomingAll[0];
  const outgoing = outgoingAll[0];

  // 가장 가까운 기념일 (결혼기념일 포함)
  const nextAnniv = useMemo(() => {
    const all = annivs.map((a) => ({ name: a.name, date: nextOccurrence(a.date, a.yearly) }));
    if (couple?.weddingDate) all.push({ name: '결혼기념일', date: nextOccurrence(couple.weddingDate, true) });
    return all.filter((a) => a.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
  }, [annivs, couple?.weddingDate, t]);

  const left = items.filter((i) => !i.done);
  const preview = [...items.filter((i) => i.done).slice(0, 1), ...left].slice(0, 3);
  const more = Math.max(0, items.length - preview.length);

  async function choose(i: number) {
    if (!incoming) return;
    setBusy(true);
    try {
      await chooseOption(coupleId, incoming, i);
    } catch {
      Alert.alert('앗', '선택을 보내지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Heart size={34} face />
          <Txt display size={22} color="#5A3A26">우리둘</Txt>
        </View>
        <RoundButton icon="settings" label="설정" onPress={() => router.push('/settings')} />
      </View>

      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Txt display size={34} accessibilityRole="header">{myName}</Txt>
          <Heart size={28} />
          <Txt display size={34}>{partnerName}</Txt>
        </View>
        <Txt size={13} color={colors.sub} style={{ marginTop: 4 }}>
          {`${koreanDate(t)} · 오늘 일정 ${events.length} · 장보기 ${left.length} 남음`}
        </Txt>
      </View>

      {incoming && <DingdongCard proposal={incoming} proposerName={partnerName} onChoose={choose} busy={busy} count={incomingAll.length} />}
      {outgoing && <DingdongWaitingCard proposal={outgoing} partnerName={partnerName} count={outgoingAll.length} />}

      <Card variant="blue" style={{ padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Couple width={92} />
        <View style={{ flex: 1 }}>
          {nextAnniv ? (
            <>
              <Txt size={13} color={colors.blueText}>{`${nextAnniv.name}까지`}</Txt>
              <Txt display size={46} style={{ lineHeight: 52 }}>{dDayLabel(nextAnniv.date)}</Txt>
            </>
          ) : (
            <Link href="/anniversaries" asChild>
              <Pressable accessibilityRole="link"><Txt display size={18}>기념일을 등록해 보세요</Txt></Pressable>
            </Link>
          )}
          {couple?.datingStart && (
            <Txt size={13} color={colors.blueText}>
              함께한 지 <Txt size={13} weight="bold">{`${daysTogether(couple.datingStart).toLocaleString()}일`}</Txt>
            </Txt>
          )}
        </View>
      </Card>

      <View>
        <SectionTitle title="오늘" doodle={<Sun size={34} />} />
        <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
          {events.length === 0 && <Empty text="오늘은 일정이 없어요" />}
          {events.map((e, i) => {
            const mine = e.authorId === uid;
            const seen = !mine ? e.reactions?.[uid] : partnerId ? e.reactions?.[partnerId] : undefined;
            return (
              <View key={e.id}>
                {i > 0 && <Divider />}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
                  <Tag label={e.category} color={categoryColor[e.category]} />
                  <View style={{ flex: 1 }}>
                    <Txt weight="medium">{`${mine ? myName : partnerName} · ${e.startTime ? `${e.startTime}${e.endTime ? ` – ${e.endTime}` : ''}` : '하루 종일'}`}</Txt>
                    <Txt size={12} color={colors.sub}>{e.returnAt ? `${e.returnAt}쯤 귀가 예정` : e.title}</Txt>
                  </View>
                  {seen && <Txt size={12} color={colors.sub}>확인함</Txt>}
                </View>
              </View>
            );
          })}
        </Card>
      </View>

      <View>
        <SectionTitle
          title="장보기"
          sub={lists[0] ? `${lists[0].name} · ${items.filter((i) => i.done).length}/${items.length}` : undefined}
          doodle={<Basket size={34} />}
          right={
            <Link href="/shopping" asChild>
              <Pressable accessibilityRole="link" hitSlop={12}><Txt size={13} weight="medium" color={colors.link}>전체 보기</Txt></Pressable>
            </Link>
          }
        />
        <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
          {preview.length === 0 && <Empty text="살 것을 추가해 보세요" />}
          {preview.map((item, i) => (
            <View key={item.id}>
              {i > 0 && <Divider />}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}>
                <CheckBox checked={item.done} label={`${item.name} 구매 완료`} onPress={() => toggleItem(coupleId, item)} />
                <Txt
                  weight={item.done ? 'regular' : 'medium'}
                  color={item.done ? colors.sub : colors.ink}
                  style={{ flex: 1, textDecorationLine: item.done ? 'line-through' : 'none' }}
                >
                  {item.name}
                </Txt>
                {!item.done && <Txt size={17}>{voteEmoji(item, partnerId, uid)}</Txt>}
              </View>
            </View>
          ))}
        </Card>
        {more > 0 && <Txt size={12} color={colors.sub} style={{ textAlign: 'center', marginTop: 8 }}>{`외 ${more}개 더 있어요`}</Txt>}
      </View>
    </Screen>
  );
}
