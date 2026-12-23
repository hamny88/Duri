import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Card, Field, PopButton, Screen, Txt } from '@/components/ui';
import { DateField } from '@/components/DateField';
import { Couple, Heart } from '@/components/Doodles';
import { signIn, signUp } from '@/lib/account';
import { colors } from '@/theme';

export default function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email || password.length < 6 || (mode === 'up' && !name)) {
      Alert.alert('입력을 확인해 주세요', '이메일, 6자 이상 비밀번호' + (mode === 'up' ? ', 이름' : '') + '이 필요해요.');
      return;
    }
    if (mode === 'up' && birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
      Alert.alert('생일 형식', '생일은 1995-03-08처럼 입력해 주세요.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'in') await signIn(email, password);
      else await signUp(email, password, name, birthday || undefined);
    } catch (e: any) {
      Alert.alert('앗, 실패했어요', friendly(e?.code));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 24 }}>
        <Couple width={120} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Heart size={30} face />
          <Txt display size={38}>우리둘</Txt>
        </View>
        <Txt color={colors.sub}>둘만의 캘린더, 장보기, 데이트, 기념일</Txt>
      </View>
      <Card style={{ padding: 18, gap: 14 }}>
        {mode === 'up' && <Field label="내 이름" value={name} onChangeText={setName} placeholder="예: 지연" />}
        <Field label="이메일" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" />
        <Field label="비밀번호" value={password} onChangeText={setPassword} secureTextEntry placeholder="6자 이상" />
        {mode === 'up' && <DateField label="생일 (선택)" value={birthday} onChange={setBirthday} maximumDate={new Date()} />}
        <PopButton label={mode === 'in' ? '로그인' : '가입하기'} onPress={submit} disabled={busy} />
      </Card>
      <Pressable accessibilityRole="button" onPress={() => setMode(mode === 'in' ? 'up' : 'in')} style={{ alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
        <Txt color={colors.link} weight="medium">{mode === 'in' ? '처음이에요 · 가입하기' : '이미 계정이 있어요 · 로그인'}</Txt>
      </Pressable>
    </Screen>
  );
}

function friendly(code?: string) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return '이메일이나 비밀번호가 맞지 않아요.';
    case 'auth/email-already-in-use':
      return '이미 가입된 이메일이에요. 로그인해 주세요.';
    case 'auth/invalid-email':
      return '이메일 형식을 확인해 주세요.';
    case 'auth/network-request-failed':
      return '인터넷 연결을 확인해 주세요.';
    default:
      return '잠시 후 다시 시도해 주세요.';
  }
}
