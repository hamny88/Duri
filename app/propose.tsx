import React, { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chip, PopButton, Screen, Txt } from '@/components/ui';
import { Bell, Icon } from '@/components/Doodles';
import { proposeVerb } from '@/components/DingdongCard';
import { useCouple } from '@/lib/session';
import { sendProposal } from '@/lib/data';
import { addDays, parseYmd, today } from '@/lib/dates';
import { colors, fonts, softCard } from '@/theme';

const WHEN = ['오늘 저녁', '내일', '이번 주말'] as const;
const WHAT = ['영화', '맛집', '산책', '전시', '집콕'];
const DEADLINE = [
  { label: '1시간 안에', hours: 1 },
  { label: '3시간 안에', hours: 3 },
  { label: '오늘 오후 6시까지', hours: -18 },
];

function whenToDate(w: string): string {
  const t = today();
  if (w === '내일') return addDays(t, 1);
  if (w === '이번 주말') {
    const dow = parseYmd(t).getDay();
    return dow === 6 || dow === 0 ? t : addDays(t, 6 - dow);
  }
  return t;
}

function deadlineIso(d: { hours: number }): string {
  const now = new Date();
  if (d.hours > 0) return new Date(now.getTime() + d.hours * 3600000).toISOString();
  const six = new Date(now);
  six.setHours(-d.hours, 0, 0, 0);
  return (six > now ? six : new Date(now.getTime() + 3600000)).toISOString();
}

/** 띵동! 보내기 */
export default function Propose() {
  const router = useRouter();
  const { uid, coupleId, myName, partnerName } = useCouple();
  const [when, setWhen] = useState<string>('오늘 저녁');
  const [customDate, setCustomDate] = useState('');
  const [what, setWhat] = useState('영화');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [deadline, setDeadline] = useState(DEADLINE[2]);
  const [busy, setBusy] = useState(false);

  const filled = options.map((o) => o.trim()).filter(Boolean);
  const date = when === '직접 선택' ? customDate : whenToDate(when);
  const valid = filled.length >= 2 && /^\d{4}-\d{2}-\d{2}$/.test(date);

  async function send() {
    if (!valid) return;
    setBusy(true);
    try {
      await sendProposal(coupleId, {
        proposerId: uid,
        whenLabel: when === '직접 선택' ? date : when,
        date,
        category: what,
        options: filled,
        deadline: deadlineIso(deadline),
      });
      router.back();
    } catch {
      Alert.alert('앗', '띵동!을 보내지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      footer={
        <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30 }}>
          <PopButton label="띵동! 보내기" onPress={send} disabled={!valid || busy} />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => router.back()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" size={22} color={colors.ink} strokeWidth={2.4} />
        </Pressable>
        <Bell size={34} />
        <Txt display size={26} accessibilityRole="header" style={{ marginLeft: 4 }}>띵동! 보내기</Txt>
      </View>

      <Group label="언제">
        {[...WHEN, '직접 선택'].map((w) => <Chip key={w} label={w} selected={when === w} onPress={() => setWhen(w)} />)}
      </Group>
      {when === '직접 선택' && (
        <TextInput value={customDate} onChangeText={setCustomDate} placeholder="2026-12-31" placeholderTextColor={colors.soft} accessibilityLabel="날짜" style={inputStyle} />
      )}

      <Group label="뭐 할까">
        {WHAT.map((w) => <Chip key={w} label={w} selected={what === w} onPress={() => setWhat(w)} />)}
      </Group>

      <View style={{ gap: 8 }}>
        <Txt display size={16} color={colors.sub}>선택지 (2–4개)</Txt>
        {options.map((o, i) => (
          <View key={i} style={{ ...softCard, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 6 }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.pinkLight, borderWidth: 1.5, borderColor: colors.brown, alignItems: 'center', justifyContent: 'center' }}>
              <Txt display size={15}>{i + 1}</Txt>
            </View>
            <TextInput
              value={o}
              onChangeText={(v) => setOptions(options.map((x, j) => (j === i ? v : x)))}
              placeholder={i === 0 ? '예: 스파이더맨' : '예: 듄'}
              placeholderTextColor={colors.soft}
              accessibilityLabel={`${i + 1}번 선택지`}
              style={{ flex: 1, minHeight: 48, fontFamily: fonts.body, fontSize: 15, color: colors.ink }}
            />
            {options.length > 2 && (
              <Pressable accessibilityRole="button" accessibilityLabel={`${i + 1}번 선택지 삭제`} onPress={() => setOptions(options.filter((_, j) => j !== i))} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="close" size={14} color={colors.sub} strokeWidth={2} />
              </Pressable>
            )}
          </View>
        ))}
        {options.length < 4 && (
          <Pressable accessibilityRole="button" onPress={() => setOptions([...options, ''])} style={{ minHeight: 48, borderRadius: 22, borderWidth: 2.5, borderStyle: 'dashed', borderColor: colors.soft, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}>
            <Icon name="plus" size={16} color={colors.sub} strokeWidth={2.4} />
            <Txt display size={16} color={colors.sub}>선택지 추가</Txt>
          </Pressable>
        )}
      </View>

      <Group label="응답 기한">
        {DEADLINE.map((d) => <Chip key={d.label} label={d.label} selected={deadline.label === d.label} onPress={() => setDeadline(d)} />)}
      </Group>

      <View style={{ gap: 8 }}>
        <Txt display size={16} color={colors.sub}>{`${partnerName}님에게 이렇게 보여요`}</Txt>
        <Card variant="pink" style={{ padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Bell size={34} />
          <View style={{ flex: 1 }}>
            <Txt display size={16}>띵동! <Txt size={11} color={colors.sub}>방금</Txt></Txt>
            <Txt size={13}>
              <Txt size={13} weight="bold">{myName}</Txt>
              {`님이 ${when === '직접 선택' ? date || '그날' : when} ${proposeVerb(what)}고 해요. 뭐 할까요?`}
            </Txt>
          </View>
        </Card>
      </View>
    </Screen>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Txt display size={16} color={colors.sub}>{label}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}

const inputStyle = { ...softCard, minHeight: 48, paddingHorizontal: 16, fontFamily: fonts.body, fontSize: 15, color: colors.ink } as const;
