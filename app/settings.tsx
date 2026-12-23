import React, { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { doc, updateDoc } from 'firebase/firestore';
import { Card, Chip, Divider, Field, PopButton, Screen, Txt } from '@/components/ui';
import { Heart, Icon } from '@/components/Doodles';
import { DateField } from '@/components/DateField';
import { db } from '@/lib/firebase';
import { useCouple } from '@/lib/session';
import { deleteAccount, leaveCouple, signOut, updateProfile } from '@/lib/account';
import { addCycle, syncCycleShare, useMyCycles } from '@/lib/data';
import { koreanDate, today } from '@/lib/dates';
import { colors } from '@/theme';
import type { CycleShare } from '@/lib/types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default function Settings() {
  const router = useRouter();
  const { uid, coupleId, couple, profile, partnerName } = useCouple();
  const [dating, setDating] = useState(couple?.datingStart ?? '');
  const [wedding, setWedding] = useState(couple?.weddingDate ?? '');
  const [name, setName] = useState(profile?.name ?? '');

  const cycles = useMyCycles(uid);
  const [share, setShare] = useState<CycleShare>(profile?.cycleShare ?? 'none');
  const [cycleStart, setCycleStart] = useState(today());
  const [memo, setMemo] = useState('');

  // 기록이나 공유 수준이 바뀌면 파트너에게 보이는 예정일도 다시 계산
  useEffect(() => {
    if (coupleId && uid) syncCycleShare(coupleId, uid, share, cycles, memo).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coupleId, uid, share, cycles.length]);

  async function saveCouple() {
    if ((dating && !DATE.test(dating)) || (wedding && !DATE.test(wedding))) return Alert.alert('날짜 형식', '2023-04-18처럼 입력해 주세요.');
    await updateDoc(doc(db, 'couples', coupleId), { datingStart: dating || null, weddingDate: wedding || null });
    if (name.trim() && name.trim() !== profile?.name) {
      await updateProfile(uid, { name: name.trim() });
      await updateDoc(doc(db, 'couples', coupleId), { [`names.${uid}`]: name.trim() });
    }
    Alert.alert('저장했어요');
  }

  async function changeShare(level: CycleShare) {
    setShare(level);
    await updateProfile(uid, { cycleShare: level });
  }

  async function recordCycle() {
    if (!DATE.test(cycleStart)) return Alert.alert('날짜 형식', '2026-12-21처럼 입력해 주세요.');
    await addCycle(uid, cycleStart);
    Alert.alert('기록했어요', share === 'none' ? '공유는 꺼져 있어요. 나만 볼 수 있어요.' : `${partnerName}님에게는 예정일만 보여요.`);
  }

  function confirmLeave() {
    Alert.alert('커플 연결 해제', '공유 데이터는 30일 동안 보관한 뒤 삭제돼요. 그 안에 다시 연결하면 되살릴 수 있어요. 해제할까요?', [
      { text: '취소' },
      { text: '해제', style: 'destructive', onPress: () => leaveCouple().catch(() => Alert.alert('해제하지 못했어요')) },
    ]);
  }

  function confirmDelete() {
    Alert.alert(
      '회원 탈퇴',
      `계정과 내 정보(프로필, 생리 기록)가 바로 삭제되고 되돌릴 수 없어요. ${partnerName}님과의 연결도 해제되고, 함께 쓰던 일정·장보기·기념일은 30일 뒤 완전히 삭제돼요. 탈퇴할까요?`,
      [
        { text: '취소' },
        {
          text: '탈퇴하기',
          style: 'destructive',
          onPress: () =>
            deleteAccount().catch((e: any) => Alert.alert('탈퇴하지 못했어요', `잠시 후 다시 시도해 주세요.\n\n(${e?.code ?? 'unknown'})`)),
        },
      ],
    );
  }

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로" onPress={() => router.back()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="chevronLeft" size={22} color={colors.ink} strokeWidth={2.4} />
        </Pressable>
        <Heart size={30} face />
        <Txt display size={26} accessibilityRole="header" style={{ marginLeft: 4 }}>설정</Txt>
      </View>

      <Card style={{ padding: 18, gap: 14 }}>
        <Txt display size={20}>우리 정보</Txt>
        <Field label="내 이름" value={name} onChangeText={setName} />
        <DateField label="사귄 날" value={dating} onChange={setDating} placeholder="2023-04-18" maximumDate={new Date()} />
        <DateField label="결혼기념일" value={wedding} onChange={setWedding} placeholder="2026-01-12" />
        <PopButton label="저장" onPress={saveCouple} />
        <Txt size={12} color={colors.sub}>{`초대 코드: ${couple?.inviteCode ?? '-'}`}</Txt>
      </Card>

      <Card style={{ padding: 18, gap: 12 }}>
        <Txt display size={20}>생리 주기 캘린더</Txt>
        <Txt size={13} color={colors.sub}>기록은 나만 가지고 있어요. 파트너에게 보일지는 여기서 정해요.</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="공유 안 함" selected={share === 'none'} onPress={() => changeShare('none')} />
          <Chip label="예정일만" selected={share === 'dates'} onPress={() => changeShare('dates')} />
          <Chip label="상세 공유" selected={share === 'detail'} onPress={() => changeShare('detail')} />
        </View>
        {share === 'detail' && (
          <Field label="컨디션 메모 (파트너에게 보여요)" value={memo} onChangeText={setMemo} onEndEditing={() => syncCycleShare(coupleId, uid, share, cycles, memo)} placeholder="예: 배가 좀 아파요" />
        )}
        <Divider />
        <DateField label="시작일 기록" value={cycleStart} onChange={setCycleStart} placeholder="2026-12-21" maximumDate={new Date()} />
        <PopButton label="기록하기" tone="white" onPress={recordCycle} />
        {cycles.slice(0, 3).map((c) => (
          <Txt key={c.id} size={13} color={colors.sub}>{`· ${koreanDate(c.start, true)} 시작`}</Txt>
        ))}
      </Card>

      <PopButton label="로그아웃" tone="white" onPress={signOut} />
      <Pressable accessibilityRole="button" onPress={confirmLeave} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Txt size={13} color={colors.sunday}>커플 연결 해제</Txt>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={confirmDelete} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Txt size={13} color={colors.sub}>회원 탈퇴</Txt>
      </Pressable>
    </Screen>
  );
}
