import React, { useState } from 'react';
import { Alert, Pressable, Share, View } from 'react-native';
import { Card, Field, PopButton, Screen, Txt } from '@/components/ui';
import { Heart } from '@/components/Doodles';
import { createInvite, deleteAccount, joinWithCode, signOut } from '@/lib/account';
import { useSession } from '@/lib/session';
import { FUNCTIONS_REGION } from '@/lib/firebase';
import { colors } from '@/theme';

/** 커플 연결: 초대 코드를 만들어 보내거나, 받은 코드를 입력 */
export default function Connect() {
  const { myName } = useSession();
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  async function makeCode() {
    setBusy(true);
    try {
      const res = await createInvite();
      setCode(res.code);
    } catch (e: any) {
      // 원인을 알 수 있게 오류 코드를 같이 보여줘요 (예: functions/not-found = 서버 함수 미배포)
      Alert.alert('초대 코드를 만들지 못했어요', `${explain(e?.code)}\n\n(${e?.code ?? 'unknown'} · ${FUNCTIONS_REGION} · ${e?.message ?? ''})`);
    } finally {
      setBusy(false);
    }
  }

  async function shareCode() {
    if (!code) return;
    await Share.share({ message: `${myName}님이 우리둘에 초대했어요! 앱에서 초대 코드 ${code} 를 입력해 주세요.` });
  }

  async function join() {
    if (input.trim().length < 6) return;
    setBusy(true);
    try {
      await joinWithCode(input);
    } catch (e: any) {
      Alert.alert('연결하지 못했어요', `${e?.message || explain(e?.code)}\n\n(${e?.code ?? 'unknown'})`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <Heart size={30} face />
        <Txt display size={30}>파트너와 연결하기</Txt>
      </View>
      <Txt color={colors.sub}>한 사람이 초대 코드를 만들고, 다른 사람이 그 코드를 입력하면 연결돼요.</Txt>

      <Card variant="pink" style={{ padding: 18, gap: 12 }}>
        <Txt display size={20}>내가 초대할게요</Txt>
        {code ? (
          <>
            <Txt display size={40} style={{ letterSpacing: 6, textAlign: 'center' }} selectable>{code}</Txt>
            <PopButton label="카톡 등으로 코드 보내기" tone="white" onPress={shareCode} />
            <Txt size={13} color={colors.sub}>파트너가 코드를 입력하면 자동으로 홈으로 넘어가요.</Txt>
          </>
        ) : (
          <PopButton label="초대 코드 만들기" tone="white" onPress={makeCode} disabled={busy} />
        )}
      </Card>

      <Card style={{ padding: 18, gap: 12 }}>
        <Txt display size={20}>코드를 받았어요</Txt>
        <Field label="초대 코드" value={input} onChangeText={(t) => setInput(t.toUpperCase())} autoCapitalize="characters" maxLength={6} placeholder="예: K7Q2MD" />
        <PopButton label="연결하기" onPress={join} disabled={busy || input.trim().length < 6} />
      </Card>

      <PopButton label="로그아웃" tone="white" onPress={signOut} />
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          Alert.alert('회원 탈퇴', '계정과 내 정보가 바로 삭제되고 되돌릴 수 없어요. 탈퇴할까요?', [
            { text: '취소' },
            { text: '탈퇴하기', style: 'destructive', onPress: () => deleteAccount().catch(() => Alert.alert('탈퇴하지 못했어요', '잠시 후 다시 시도해 주세요.')) },
          ])
        }
        style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
      >
        <Txt size={13} color={colors.sub}>회원 탈퇴</Txt>
      </Pressable>
    </Screen>
  );
}

function explain(code?: string): string {
  switch (code) {
    case 'functions/not-found':
      return '서버 함수를 찾지 못했어요. Cloud Functions가 배포됐는지, 지역(EXPO_PUBLIC_FUNCTIONS_REGION)이 맞는지 확인해 주세요.';
    case 'functions/unauthenticated':
      return '로그인이 풀렸어요. 다시 로그인해 주세요.';
    case 'functions/internal':
      return '서버에서 오류가 났어요. Firebase 콘솔의 Functions 로그를 확인해 주세요.';
    case 'functions/unavailable':
    case 'functions/deadline-exceeded':
      return '서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.';
    default:
      return '잠시 후 다시 시도해 주세요.';
  }
}
