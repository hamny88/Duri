import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { Couple, UserProfile } from './types';

interface Session {
  loading: boolean;
  user: User | null;
  profile: UserProfile | null;
  couple: Couple | null;
  /** 파트너 uid (연결 전이면 null) */
  partnerId: string | null;
  myName: string;
  partnerName: string;
}

const Ctx = createContext<Session>({
  loading: true,
  user: null,
  profile: null,
  couple: null,
  partnerId: null,
  myName: '',
  partnerName: '',
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileReady, setProfileReady] = useState(false);
  const [couple, setCouple] = useState<Couple | null>(null);

  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u);
    setAuthReady(true);
  }), []);

  useEffect(() => {
    setProfile(null);
    setProfileReady(false);
    if (!user) return;
    return onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        setProfile(snap.exists() ? ({ uid: user.uid, ...snap.data() } as UserProfile) : null);
        setProfileReady(true);
      },
      () => setProfileReady(true),
    );
  }, [user]);

  const coupleId = profile?.coupleId ?? null;
  useEffect(() => {
    setCouple(null);
    if (!coupleId) return;
    return onSnapshot(doc(db, 'couples', coupleId), (snap) => {
      setCouple(snap.exists() ? ({ id: snap.id, ...snap.data() } as Couple) : null);
    });
  }, [coupleId]);

  const value = useMemo<Session>(() => {
    const partnerId = couple?.members.find((m) => m !== user?.uid) ?? null;
    return {
      loading: !authReady || (!!user && !profileReady),
      user,
      profile,
      couple,
      partnerId,
      myName: profile?.name ?? '',
      partnerName: (partnerId && couple?.names?.[partnerId]) || '파트너',
    };
  }, [authReady, user, profileReady, profile, couple]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);

/** 연결된 커플에서만 쓰는 화면용: coupleId와 내 uid를 바로 꺼냄 */
export function useCouple() {
  const s = useSession();
  return { ...s, uid: s.user?.uid ?? '', coupleId: s.couple?.id ?? '' };
}
