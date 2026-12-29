// 날짜는 모두 로컬 기준 'YYYY-MM-DD' 문자열로 다뤄요 (시간대 문제 방지).

export function ymd(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseYmd(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function today(): string {
  return ymd(new Date());
}

export function addDays(s: string, n: number): string {
  const d = parseYmd(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
}

export function diffDays(from: string, to: string): number {
  return Math.round((parseYmd(to).getTime() - parseYmd(from).getTime()) / 86400000);
}

/** 매년 반복되는 기념일의 다음 날짜 (오늘 포함) */
export function nextOccurrence(date: string, yearly: boolean, base = today()): string {
  if (!yearly) return date;
  const b = parseYmd(base);
  const [, m, d] = date.split('-').map(Number);
  let next = new Date(b.getFullYear(), m - 1, d);
  if (next < b) next = new Date(b.getFullYear() + 1, m - 1, d);
  return ymd(next);
}

export function dDayLabel(target: string, base = today()): string {
  const n = diffDays(base, target);
  if (n === 0) return 'D-DAY';
  return n > 0 ? `D-${n}` : `D+${-n}`;
}

/** 함께한 날 (사귄 날을 1일로 셈) */
export function daysTogether(start: string, base = today()): number {
  return diffDays(start, base) + 1;
}

/** 다음 주년: 사귄 날로부터 돌아오는 N주년과 그 날짜 (오늘이 주년이면 오늘) */
export function nextYearAnniversary(start: string, base = today()): { years: number; date: string } {
  const date = nextOccurrence(start, true, base);
  return { years: Number(date.slice(0, 4)) - Number(start.slice(0, 4)), date };
}

/** 기간 [from, to] 안에 들어오는 기념일 날짜들 (매년 반복이면 해마다) */
export function occurrencesInRange(date: string, yearly: boolean, from: string, to: string): string[] {
  if (!yearly) return date >= from && date <= to ? [date] : [];
  const out: string[] = [];
  const md = date.slice(5);
  for (let y = Number(from.slice(0, 4)); y <= Number(to.slice(0, 4)); y++) {
    const d = `${y}-${md}`;
    if (d >= from && d <= to && d >= date) out.push(d);
  }
  return out;
}

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

export function koreanDate(s: string, withYear = false): string {
  const d = parseYmd(s);
  const base = `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}요일`;
  return withYear ? `${d.getFullYear()}년 ${base}` : base;
}

export function shortDate(s: string): string {
  const d = parseYmd(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/** 달력 칸: 앞쪽 빈칸(null) + 1..말일 */
export function monthGrid(year: number, month: number): (number | null)[] {
  const first = new Date(year, month, 1).getDay();
  const last = new Date(year, month + 1, 0).getDate();
  return [...Array(first).fill(null), ...Array.from({ length: last }, (_, i) => i + 1)];
}

/** 지난 기록으로 다음 생리 예정일 예측 (평균 주기, 기본 28일) */
export function predictCycle(starts: string[], lengths: number[]): { nextStart: string; nextEnd: string } | null {
  if (!starts.length) return null;
  const sorted = [...starts].sort();
  const gaps = sorted.slice(1).map((s, i) => diffDays(sorted[i], s)).filter((g) => g > 15 && g < 60);
  const cycle = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 28;
  const len = lengths.length ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 5;
  let next = addDays(sorted[sorted.length - 1], cycle);
  while (diffDays(today(), next) < -len) next = addDays(next, cycle);
  return { nextStart: next, nextEnd: addDays(next, len - 1) };
}
