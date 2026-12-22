import type { Timestamp } from 'firebase/firestore';

export type CycleShare = 'none' | 'dates' | 'detail';

export interface UserProfile {
  uid: string;
  name: string;
  birthday?: string; // YYYY-MM-DD
  coupleId?: string | null;
  pushToken?: string | null;
  cycleShare?: CycleShare;
  quietStart?: number; // 방해 금지 시작 (시)
  quietEnd?: number;
  timeZone?: string;
}

export interface Couple {
  id: string;
  members: string[];
  names: Record<string, string>;
  inviteCode: string;
  datingStart?: string; // 사귄 날 YYYY-MM-DD
  weddingDate?: string; // 결혼기념일 YYYY-MM-DD
}

export interface CalendarEvent {
  id: string;
  authorId: string;
  title: string;
  category: string;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string;
  returnAt?: string; // 귀가 예정 HH:mm
  visibility: 'shared' | 'private';
  reactions?: Record<string, { type: 'seen' | 'like'; text?: string }>;
  createdAt?: Timestamp;
}

export interface ShoppingList {
  id: string;
  name: string;
  order: number;
}

export interface ShoppingItem {
  id: string;
  listId: string;
  name: string;
  note?: string;
  authorId: string;
  done: boolean;
  votes?: Record<string, 1 | -1>;
  createdAt?: Timestamp;
}

export interface DateProposal {
  id: string;
  proposerId: string;
  whenLabel: string; // '오늘 저녁' 등
  date: string; // YYYY-MM-DD
  category: string;
  options: string[];
  deadline: string; // ISO
  status: 'pending' | 'chosen' | 'expired' | 'countered';
  chosenIndex?: number;
  createdAt?: Timestamp;
}

export interface Anniversary {
  id: string;
  ownerId: string;
  name: string;
  date: string; // YYYY-MM-DD (원래 날짜)
  yearly: boolean;
  remindDays: number[]; // [30, 7, 1, 0]
  hiddenFrom: string; // 몰래 준비: 이 uid에게는 안 보임. 없으면 ''
  note?: string;
}

export interface SharedCycle {
  uid: string;
  level: 'dates' | 'detail';
  nextStart: string;
  nextEnd: string;
  memo?: string;
}
