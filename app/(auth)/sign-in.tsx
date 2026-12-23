import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Card, Field, PopButton, Screen, Txt } from '@/components/ui';
import { DateField } from '@/components/DateField';
import { Couple, Heart } from '@/components/Doodles';
import { createProfile, signIn, signOut, signUp } from '@/lib/account';
import { useSession } from '@/lib/session';
import { colors } from '@/theme';

export default function SignIn() {
  const { user, profile } = useSession();
  if (user && !profile) return <FinishProfile uid={user.uid} email={user.email ?? ''} />;
  return <SignInForm />;
}

/** 로그인은 됐는데 프로필 문서가 없을 때 (예: 보안 규칙 배포 전에 가입한 계정) */
function FinishProfile({ uid, email }: { uid: string; email: string }) {
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return Alert.alert('이름이 필요해요', '예: 지연');
    setBusy(true);
    try {
      await createProfile(uid, name, birthday || undefined);
    } catch (e: any) {
      Alert.alert('프로필을 저장하지 못했어요', `Firestore 보안 규칙이 배포됐는지 확인해 주세요.\n\n(${e?.code ?? 'unknown'})`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 24 }}>
        <Heart size={40} face />
        <Txt display size={28}>거의 다 됐어요!</Txt>
        <Txt color={colors.sub} style={{ textAlign: 'center' }}>{`${email} 계정으로 로그인했어요.\n이름만 알려 주세요.`}</Txt>
      </View>
      <Card style={{ padding: 18, gap: 14 }}>
        <Field label="내 이름" value={name} onChangeText={setName} placeholder="예: 지연" />
        <DateField label="생일 (선택)" value={birthday} onChange={setBirthday} maximumDate={new Date()} />
        <PopButton label={busy ? '저장 중…' : '시작하기'} onPress={save} disabled={busy} />
      </Card>
      <Pressable accessibilityRole="button" onPress={signOut} style={{ alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
        <Txt color={colors.link} weight="medium">다른 계정으로 로그인</Txt>
      </Pressable>
    </Screen>
  );
}

function SignInForm() {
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
      Alert.alert('앗, 실패했어요', `${friendly(e?.code)}\n\n(${e?.code ?? e?.message ?? 'unknown'})`);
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
        <PopButton label={busy ? '잠시만요…' : mode === 'in' ? '로그인' : '가입하기'} onPress={submit} disabled={busy} />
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
