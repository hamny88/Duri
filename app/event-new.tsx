import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Chip, Field, PopButton, Screen, Txt } from '@/components/ui';
import { CalendarFace, Icon } from '@/components/Doodles';
import { DateField } from '@/components/DateField';
import { useCouple } from '@/lib/session';
import { addEvent } from '@/lib/data';
import { today } from '@/lib/dates';
import { colors, eventCategories } from '@/theme';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** 일정 등록 - 등록하면 파트너에게 바로 알림이 가요 (Cloud Functions) */
export default function NewEvent() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date?: string }>();
  const { uid, coupleId, partnerName } = useCouple();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('회식');
  const [date, setDate] = useState(params.date || today());
  const [start, setStart] = useState('19:00');
  const [end, setEnd] = useState('');
  const [returnAt, setReturnAt] = useState('');
  const [privateOnly, setPrivateOnly] = useState(false);
  const [busy, setBusy] = useState(false);

  const showReturn = category === '회식' || category === '야근';

  async function save() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Alert.alert('날짜 형식', '2026-12-22처럼 입력해 주세요.');
    for (const t of [start, end, returnAt]) if (t && !TIME.test(t)) return Alert.alert('시간 형식', '19:00처럼 입력해 주세요.');
    setBusy(true);
    try {
      await addEvent(coupleId, {
        authorId: uid,
        title: title.trim() || category,
        category,
        date,
        ...(start ? { startTime: start } : {}),
        ...(end ? { endTime: end } : {}),
        ...(showReturn && returnAt ? { returnAt } : {}),
        visibility: privateOnly ? 'private' : 'shared',
      });
      router.back();
    } catch {
      Alert.alert('앗', '일정을 저장하지 못했어요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      footer={
        <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30 }}>
          <PopButton label="등록하기" onPress={save} disabled={busy} />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => router.back()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" size={22} color={colors.ink} strokeWidth={2.4} />
        </Pressable>
        <CalendarFace size={34} />
        <Txt display size={26} accessibilityRole="header" style={{ marginLeft: 4 }}>일정 등록</Txt>
      </View>

      <View style={{ gap: 8 }}>
        <Txt display size={16} color={colors.sub}>종류</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {eventCategories.map((c) => <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />)}
        </View>
      </View>

      <Field label="제목 (선택)" value={title} onChangeText={setTitle} placeholder={`예: 팀 ${category}`} />
      <DateField label="날짜" value={date} onChange={setDate} placeholder="2026-12-22" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}><Field label="시작" value={start} onChangeText={setStart} placeholder="19:00" /></View>
        <View style={{ flex: 1 }}><Field label="끝 (선택)" value={end} onChangeText={setEnd} placeholder="22:00" /></View>
      </View>
      {showReturn && <Field label="몇 시쯤 들어갈게 (선택)" value={returnAt} onChangeText={setReturnAt} placeholder="22:00" />}

      <View style={{ gap: 8 }}>
        <Txt display size={16} color={colors.sub}>공개 범위</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="같이 보기" selected={!privateOnly} onPress={() => setPrivateOnly(false)} />
          <Chip label="나만 보기" selected={privateOnly} onPress={() => setPrivateOnly(true)} />
        </View>
        <Txt size={12} color={colors.sub}>
          {privateOnly ? '나에게만 보이고 알림도 가지 않아요.' : `등록하면 ${partnerName}님에게 바로 알림이 가요.`}
        </Txt>
      </View>
    </Screen>
  );
}
