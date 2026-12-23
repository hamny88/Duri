import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, Field, PopButton, Screen, Txt } from '@/components/ui';
import { Gift, Icon } from '@/components/Doodles';
import { DateField } from '@/components/DateField';
import { useCouple } from '@/lib/session';
import { addAnniversary } from '@/lib/data';
import { colors } from '@/theme';

const REMIND = [30, 7, 1, 0];

export default function NewAnniversary() {
  const router = useRouter();
  const { uid, coupleId, partnerId, partnerName } = useCouple();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [yearly, setYearly] = useState(true);
  const [remind, setRemind] = useState<number[]>([7, 1]);
  const [secret, setSecret] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return Alert.alert('이름이 필요해요', '예: 지연 생일');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Alert.alert('날짜 형식', '1995-03-08처럼 입력해 주세요.');
    setBusy(true);
    try {
      await addAnniversary(coupleId, {
        ownerId: uid,
        name: name.trim(),
        date,
        yearly,
        remindDays: [...remind].sort((a, b) => b - a),
        hiddenFrom: secret && partnerId ? partnerId : '',
        note: note.trim(),
      });
      router.back();
    } catch {
      Alert.alert('앗', '기념일을 저장하지 못했어요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      footer={
        <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30 }}>
          <PopButton label="저장하기" onPress={save} disabled={busy} />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => router.back()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" size={22} color={colors.ink} strokeWidth={2.4} />
        </Pressable>
        <Gift size={34} />
        <Txt display size={26} accessibilityRole="header" style={{ marginLeft: 4 }}>기념일 추가</Txt>
      </View>

      <Field label="이름" value={name} onChangeText={setName} placeholder="예: 지연 생일, 장모님 생신" />
      <DateField label="날짜" value={date} onChange={setDate} />
      <Field label="메모 (선택)" value={note} onChangeText={setNote} placeholder="예: 처가" />

      <View style={{ gap: 8 }}>
        <Txt display size={16} color={colors.sub}>반복</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="매년" selected={yearly} onPress={() => setYearly(true)} />
          <Chip label="한 번만" selected={!yearly} onPress={() => setYearly(false)} />
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Txt display size={16} color={colors.sub}>미리 알림</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {REMIND.map((d) => (
            <Chip
              key={d}
              label={d === 0 ? '당일' : `${d}일 전`}
              selected={remind.includes(d)}
              onPress={() => setRemind(remind.includes(d) ? remind.filter((x) => x !== d) : [...remind, d])}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Txt display size={16} color={colors.sub}>몰래 준비</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="같이 보기" selected={!secret} onPress={() => setSecret(false)} />
          <Chip label="나만 보기 (몰래 준비)" selected={secret} onPress={() => setSecret(true)} />
        </View>
        <Txt size={12} color={colors.sub}>{secret ? `${partnerName}님에게는 보이지 않고, 알림도 나에게만 와요.` : '둘 다 보고, 둘 다 알림을 받아요.'}</Txt>
      </View>
    </Screen>
  );
}
