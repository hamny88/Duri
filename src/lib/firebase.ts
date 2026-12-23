import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
// getReactNativePersistence는 React Native 번들(firebase/auth의 react-native 진입점)에만 있어요.
// @ts-ignore - 웹 타입 정의에는 없지만 Metro가 RN 빌드를 골라 줍니다.
import { getReactNativePersistence, initializeAuth, getAuth, Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(config.apiKey && config.projectId);

// 설정이 비어 있어도 앱이 바로 죽지 않게 자리표시 값으로 초기화하고, 화면에서 설정 안내를 보여줘요.
export const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfigured ? config : { ...config, apiKey: 'missing-api-key', projectId: 'missing-project' });

let authInstance: Auth;
try {
  authInstance = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch {
  // 핫 리로드로 두 번 초기화될 때
  authInstance = getAuth(app);
}
export const auth = authInstance;
export const db = getFirestore(app);
// 서버 함수 지역은 Firestore(nam5)와 짝인 us-central1로 고정해요.
// (.env 값이 캐시에 남아 예전 지역을 부르는 문제를 막기 위해 코드에 직접 적어요)
export const FUNCTIONS_REGION = 'us-central1';
export const functions = getFunctions(app, FUNCTIONS_REGION);
