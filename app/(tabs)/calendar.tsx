import React, { useMemo, useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chip, Divider, Empty, PopButton, Screen, Tag, Txt } from '@/components/ui';
import { CalendarFace, Icon } from '@/components/Doodles';
import { useCouple } from '@/lib/session';
import { deleteEvent, inRange, reactToEvent, useEvents, useSharedCycles } from '@/lib/data';
import { addDays, koreanDate, monthGrid, parseYmd, today, ymd } from '@/lib/dates';
import { categoryColor, colors, fonts, pop } from '@/theme';
import type { CalendarEvent } from '@/lib/types';

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

export default function CalendarScreen() {
  const router = useRouter();
  const { uid, coupleId, myName, partnerId, partnerName } = useCouple();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [mode, setMode] = useState<'month' | 'week'>('month');
  const [selected, setSelected] = useState(today());

  const from = mode === 'month' ? ymd(new Date(cursor.y, cursor.m, 1)) : weekStart(selected);
  const to = mode === 'month' ? ymd(new Date(cursor.y, cursor.m + 1, 0)) : addDays(weekStart(selected), 6);
  const { data: events } = useEvents(coupleId, uid, from, to);
  // 공유를 켠 사람의 예정일만 들어 있어요 (공유 안 함이면 문서 자체가 없음)
  const cycles = useSharedCycles(coupleId).data;

  const byDate = useMemo(() => {
    const m: Record<string, CalendarEvent[]> = {};
    events.forEach((e) => (m[e.date] ||= []).push(e));
    return m;
  }, [events]);

  const days: (string | null)[] =
    mode === 'month'
      ? monthGrid(cursor.y, cursor.m).map((d) => (d ? ymd(new Date(cursor.y, cursor.m, d)) : null))
      : Array.from({ length: 7 }, (_, i) => addDays(from, i));

  function move(dir: number) {
    if (mode === 'month') {
      const d = new Date(cursor.y, cursor.m + dir, 1);
      setCursor({ y: d.getFullYear(), m: d.getMonth() });
    } else {
      const next = addDays(selected, dir * 7);
      setSelected(next);
      const d = parseYmd(next);
      setCursor({ y: d.getFullYear(), m: d.getMonth() });
    }
  }

  const isPeriod = (date: string) => cycles.some((c) => inRange(date, c.nextStart, c.nextEnd));
  const dayEvents = byDate[selected] ?? [];

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <CalendarFace size={36} />
            <Pressable accessibilityRole="button" accessibilityLabel="이전" onPress={() => move(-1)} style={{ width: 36, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="chevronLeft" size={20} color={colors.ink} strokeWidth={2.4} />
            </Pressable>
            <Txt display size={24} accessibilityRole="header">{`${cursor.m + 1}월`}</Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="다음" onPress={() => move(1)} style={{ width: 36, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="chevronRight" size={20} color={colors.ink} strokeWidth={2.4} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Chip label="월" selected={mode === 'month'} onPress={() => setMode('month')} />
            <Chip label="주" selected={mode === 'week'} onPress={() => setMode('week')} />
          </View>
        </View>

        <Card variant="pop" style={{ paddingHorizontal: 8, paddingTop: 12, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', paddingBottom: 6 }}>
            {WEEK.map((w, i) => (
              <Txt key={w} display size={14} color={i === 0 ? colors.sunday : colors.sub} style={{ flex: 1, textAlign: 'center' }}>{w}</Txt>
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {days.map((date, i) => (
              <View key={date ?? `e${i}`} style={{ width: `${100 / 7}%`, height: 54 }}>
                {date && (
                  <DayCell
                    date={date}
                    selected={date === selected}
                    isToday={date === today()}
                    sunday={parseYmd(date).getDay() === 0}
                    events={byDate[date] ?? []}
                    uid={uid}
                    period={isPeriod(date)}
                    onPress={() => setSelected(date)}
                  />
                )}
              </View>
            ))}
          </View>
        </Card>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          <Legend dot={{ backgroundColor: colors.brown }} label={myName} />
          <Legend dot={{ borderWidth: 1.6, borderColor: colors.brown }} label={partnerName} />
          <Legend dot={{ backgroundColor: '#FF9FB5', borderWidth: 1.2, borderColor: colors.brown }} label="함께" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 14, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: colors.sub }} />
            <Txt size={12} color={colors.sub}>그날 (공유 시)</Txt>
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Txt display size={20}>{koreanDate(selected)}</Txt>
          <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
            {dayEvents.length === 0 && <Empty text="일정이 없어요" />}
            {dayEvents.map((e, i) => (
              <View key={e.id}>
                {i > 0 && <Divider />}
                <EventRow event={e} uid={uid} partnerId={partnerId} myName={myName} partnerName={partnerName} coupleId={coupleId} />
              </View>
            ))}
          </Card>
        </View>
        <View style={{ height: 70 }} />
      </Screen>
      <PopButton
        label="일정 등록"
        icon={<Icon name="plus" size={18} color={colors.ink} strokeWidth={2.6} />}
        onPress={() => router.push({ pathname: '/event-new', params: { date: selected } })}
        style={{ position: 'absolute', right: 20, bottom: 20, borderRadius: 26 }}
      />
    </View>
  );
}

function weekStart(date: string) {
  return addDays(date, -parseYmd(date).getDay());
}

function Legend({ dot, label }: { dot: object; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={[{ width: 9, height: 9, borderRadius: 5 }, dot]} />
      <Txt size={12} color={colors.sub}>{label}</Txt>
    </View>
  );
}

function DayCell({ date, selected, isToday, sunday, events, uid, period, onPress }: { date: string; selected: boolean; isToday: boolean; sunday: boolean; events: CalendarEvent[]; uid: string; period: boolean; onPress: () => void }) {
  const kinds = new Set(events.map((e) => (e.category === '데이트' ? 'a' : e.authorId === uid ? 'i' : 'o')));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${koreanDate(date)} 일정 ${events.length}개`} accessibilityState={{ selected }} onPress={onPress} style={{ flex: 1, alignItems: 'center', paddingTop: 3, gap: 3 }}>
      <View
        style={[
          { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
          selected && { backgroundColor: colors.pink, borderWidth: 2, borderColor: colors.brown },
          !selected && isToday && { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.brown },
        ]}
      >
        <Txt display size={16} color={sunday ? colors.sunday : colors.ink}>{parseYmd(date).getDate()}</Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 3, height: 7 }}>
        {kinds.has('i') && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.brown }} />}
        {kinds.has('o') && <View style={{ width: 7, height: 7, borderRadius: 4, borderWidth: 1.6, borderColor: colors.brown }} />}
        {kinds.has('a') && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF9FB5', borderWidth: 1.2, borderColor: colors.brown }} />}
      </View>
      {period && <View style={{ position: 'absolute', bottom: 0, left: 6, right: 6, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: colors.sub }} />}
    </Pressable>
  );
}

function EventRow({ event, uid, partnerId, myName, partnerName, coupleId }: { event: CalendarEvent; uid: string; partnerId: string | null; myName: string; partnerName: string; coupleId: string }) {
  const mine = event.authorId === uid;
  const [reply, setReply] = useState('');
  const partnerReaction = partnerId ? event.reactions?.[partnerId] : undefined;
  const myReaction = event.reactions?.[uid];
  const time = event.startTime ? `${event.startTime}${event.endTime ? ` – ${event.endTime}` : ''}` : '하루 종일';

  return (
    <View style={{ paddingVertical: 12, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Tag label={event.category} color={categoryColor[event.category]} />
        <View style={{ flex: 1 }}>
          <Txt weight="medium">{`${mine ? myName : partnerName} · ${event.title}`}</Txt>
          <Txt size={12} color={colors.sub}>{`${time}${event.returnAt ? ` · ${event.returnAt}쯤 귀가 예정` : ''}${event.visibility === 'private' ? ' · 나만 보기' : ''}`}</Txt>
        </View>
        {mine && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="일정 삭제"
            hitSlop={10}
            onPress={() => Alert.alert('일정 삭제', `'${event.title}' 일정을 지울까요?`, [{ text: '취소' }, { text: '삭제', style: 'destructive', onPress: () => deleteEvent(coupleId, event.id) }])}
          >
            <Icon name="close" size={16} color={colors.sub} />
          </Pressable>
        )}
      </View>

      {mine && partnerReaction && (
        <Txt size={13} color={colors.sub}>{`${partnerName}님이 확인했어요${partnerReaction.text ? ` · "${partnerReaction.text}"` : ''}`}</Txt>
      )}

      {!mine &&
        (myReaction ? (
          <Txt size={13} color={colors.sub}>{`확인했어요${myReaction.text ? ` · "${myReaction.text}"` : ''}`}</Txt>
        ) : (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              value={reply}
              onChangeText={setReply}
              placeholder="한 줄 반응 (선택)"
              placeholderTextColor={colors.soft}
              accessibilityLabel="한 줄 반응"
              style={{ flex: 1, minHeight: 40, borderWidth: 2, borderColor: colors.soft, borderRadius: 14, paddingHorizontal: 12, fontFamily: fonts.body, color: colors.ink, backgroundColor: colors.card }}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => reactToEvent(coupleId, event.id, uid, 'seen', reply.trim())}
              style={{ ...pop, borderWidth: 2, shadowOffset: { width: 2, height: 3 }, minHeight: 40, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.pink, justifyContent: 'center' }}
            >
              <Txt display size={15}>확인했어요</Txt>
            </Pressable>
          </View>
        ))}
    </View>
  );
}
