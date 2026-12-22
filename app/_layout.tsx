import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Jua_400Regular } from '@expo-google-fonts/jua';
import { NotoSansKR_400Regular, NotoSansKR_500Medium, NotoSansKR_700Bold } from '@expo-google-fonts/noto-sans-kr';
import { SessionProvider, useSession } from '@/lib/session';
import { registerPush } from '@/lib/push';
import { firebaseConfigured } from '@/lib/firebase';
import { Screen, Txt } from '@/components/ui';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function Gate() {
  const { loading, user, profile } = useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === '(auth)';
    if (!user || !profile) {
      if (segments[1] !== 'sign-in') router.replace('/sign-in');
    } else if (!profile.coupleId) {
      if (segments[1] !== 'connect') router.replace('/connect');
    } else if (inAuth) {
      router.replace('/');
    }
  }, [loading, user, profile, segments, router]);

  useEffect(() => {
    if (user && profile?.coupleId) registerPush(user.uid).catch((e) => console.warn('push', e));
  }, [user, profile?.coupleId]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.brown} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="propose" options={{ presentation: 'modal' }} />
      <Stack.Screen name="event-new" options={{ presentation: 'modal' }} />
      <Stack.Screen name="anniversary-new" options={{ presentation: 'modal' }} />
      <Stack.Screen name="settings" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Jua_400Regular, NotoSansKR_400Regular, NotoSansKR_500Medium, NotoSansKR_700Bold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  if (!firebaseConfigured) {
    return (
      <SafeAreaProvider>
        <Screen>
          <Txt display size={26}>Firebase 설정이 필요해요</Txt>
          <Txt>프로젝트 폴더의 .env.example을 .env로 복사하고 Firebase 웹 앱 설정값을 채운 뒤 다시 실행해 주세요. 자세한 방법은 README에 있어요.</Txt>
        </Screen>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SessionProvider>
        <Gate />
      </SessionProvider>
    </SafeAreaProvider>
  );
}
