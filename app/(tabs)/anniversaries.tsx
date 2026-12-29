import React, { useMemo } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Divider, Empty, Header, PopButton, RoundButton, Screen, Txt } from '@/components/ui';
import { Couple, Gift, Heart, Icon } from '@/components/Doodles';
import { useCouple } from '@/lib/session';
import { deleteAnniversary, useAnniversaries } from '@/lib/data';
import { dDayLabel, daysTogether, koreanDate, nextOccurrence, nextYearAnniversary, shortDate, today } from '@/lib/dates';
import { colors } from '@/theme';

export default function Anniversaries() {
  const router = useRouter();
  const { uid, coupleId, couple, myName, partnerName } = useCouple();
  const { data } = useAnniversaries(coupleId, uid);
  const t = today();

  const list = useMemo(() => {
    const rows = data.map((a) => ({ ...a, next: nextOccurrence(a.date, a.yearly), builtin: false }));
    if (couple?.weddingDate) {
      const years = Number(nextOccurrence(couple.weddingDate, true).slice(0, 4)) - Number(couple.weddingDate.slice(0, 4));
      rows.push({ id: 'wedding', ownerId: '', name: `결혼 ${years}주년`, date: couple.weddingDate, yearly: true, remindDays: [30, 7, 1], hiddenFrom: '', next: nextOccurrence(couple.weddingDate, true), builtin: true });
    }
    return rows.filter((r) => r.next >= t).sort((a, b) => a.next.localeCompare(b.next));
  }, [data, couple?.weddingDate, t]);

  const hero = list[0];
  const rest = list.slice(1);
  const nextYear = couple?.datingStart ? nextYearAnniversary(couple.datingStart) : null;

  return (
    <Screen>
      <Header title="기념일" doodle={<Gift size={38} />} right={<RoundButton icon="plus" label="기념일 추가" onPress={() => router.push('/anniversary-new')} />} />

      {hero ? (
        <Card variant="blue" style={{ padding: 20, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Couple width={88} />
            <View style={{ flex: 1 }}>
              <Txt size={13} color={colors.blueText}>다가오는 기념일</Txt>
              <Txt display size={20}>{hero.name}</Txt>
              <Txt size={12} color={colors.blueText}>{koreanDate(hero.next, true)}</Txt>
            </View>
            <Txt display size={38}>{dDayLabel(hero.next)}</Txt>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {hero.remindDays.map((d) => (
              <View key={d} style={{ backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.soft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Txt size={12}>{d === 0 ? '당일 알림' : `${d}일 전 알림`}</Txt>
              </View>
            ))}
          </View>
          <PopButton label="같이 계획 세우기" tone="white" onPress={() => router.push('/propose')} />
        </Card>
      ) : (
        <Card style={{ padding: 18 }}>
          <Empty text="+ 버튼으로 결혼기념일, 생일을 등록해 보세요" />
        </Card>
      )}

      {couple?.datingStart && nextYear && nextYear.years > 0 && (
        <Card variant="yellow" style={{ paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Heart size={30} />
          <View style={{ flex: 1 }}>
            <Txt size={13} color={colors.sub}>{`${myName} ♡ ${partnerName} 함께한 지`}</Txt>
            <Txt display size={22}>{`${daysTogether(couple.datingStart).toLocaleString()}일`}</Txt>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Txt size={12} color={colors.sub}>{`다음 기념일까지 ${dDayLabel(nextYear.date)}`}</Txt>
            <Txt display size={15}>{`${nextYear.years}주년 · ${shortDate(nextYear.date)}`}</Txt>
          </View>
        </Card>
      )}

      <View style={{ gap: 10 }}>
        <Txt display size={20}>모든 기념일</Txt>
        <Card style={{ paddingHorizontal: 16 }}>
          {rest.length === 0 && <Empty text="다른 기념일이 없어요" />}
          {rest.map((a, i) => (
            <View key={a.id}>
              {i > 0 && <Divider />}
              <Pressable
                disabled={a.builtin}
                onLongPress={() => Alert.alert('기념일 삭제', `'${a.name}'을(를) 지울까요?`, [{ text: '취소' }, { text: '삭제', style: 'destructive', onPress: () => deleteAnniversary(coupleId, a.id) }])}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62 }}
              >
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Txt weight="medium">{a.name}</Txt>
                    {!!a.hiddenFrom && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.pinkLight, borderWidth: 1.5, borderColor: colors.brown, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1 }}>
                        <Icon name="lock" size={12} color={colors.ink} strokeWidth={2.2} />
                        <Txt display size={12}>몰래 준비</Txt>
                      </View>
                    )}
                  </View>
                  <Txt size={12} color={colors.sub}>{`${a.yearly ? shortDate(a.next) : koreanDate(a.next, true)}${a.note ? ` · ${a.note}` : ''}`}</Txt>
                </View>
                <Txt display size={19}>{dDayLabel(a.next)}</Txt>
              </Pressable>
            </View>
          ))}
        </Card>
        <Txt size={12} color={colors.sub}>{`'몰래 준비'는 나에게만 보여요. ${partnerName}님 화면에는 표시되지 않아요. 항목을 길게 누르면 지울 수 있어요.`}</Txt>
      </View>
    </Screen>
  );
}
