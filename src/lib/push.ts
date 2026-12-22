import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** 푸시 권한을 받고 Expo 푸시 토큰을 내 프로필에 저장 (Cloud Functions가 이 토큰으로 보내요) */
export async function registerPush(uid: string): Promise<string | null> {
  if (!Device.isDevice) return null; // 시뮬레이터는 푸시 불가

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: '우리둘',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  let status = current.status;
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId || Constants.easConfig?.projectId;
  if (!projectId) {
    console.warn('app.json의 extra.eas.projectId가 비어 있어 푸시 토큰을 받을 수 없어요. `npx eas init`을 실행하세요.');
    return null;
  }
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await updateDoc(doc(db, 'users', uid), { pushToken: token });
  return token;
}
