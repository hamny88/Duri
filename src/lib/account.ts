import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from './firebase';
import type { UserProfile } from './types';

export async function signUp(email: string, password: string, name: string, birthday?: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await setDoc(doc(db, 'users', cred.user.uid), {
    name: name.trim(),
    birthday: birthday || null,
    coupleId: null,
    cycleShare: 'none',
    quietStart: 23,
    quietEnd: 7,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul',
    createdAt: serverTimestamp(),
  });
}

export async function signIn(email: string, password: string) {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signOut() {
  await fbSignOut(auth);
}

export async function updateProfile(uid: string, patch: Partial<Omit<UserProfile, 'uid' | 'coupleId'>>) {
  await updateDoc(doc(db, 'users', uid), patch as Record<string, unknown>);
}

/** 내 커플 공간을 만들고 초대 코드를 받음 (서버 함수) */
export async function createInvite(): Promise<{ coupleId: string; code: string }> {
  const fn = httpsCallable<unknown, { coupleId: string; code: string }>(functions, 'createCouple');
  const res = await fn({});
  return res.data;
}

/** 파트너가 준 초대 코드로 연결 (서버 함수) */
export async function joinWithCode(code: string): Promise<void> {
  const fn = httpsCallable<{ code: string }, { coupleId: string }>(functions, 'joinCouple');
  await fn({ code: code.trim().toUpperCase() });
}

/** 커플 연결 해제 (공유 데이터는 30일 보관 후 삭제 - 서버 함수) */
export async function leaveCouple(): Promise<void> {
  const fn = httpsCallable(functions, 'leaveCouple');
  await fn({});
}
