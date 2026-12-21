import type { DateKey } from '../data/types';

const pad = (n: number) => String(n).padStart(2, '0');

export const toKey = (d: Date): DateKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k: DateKey): Date => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const todayKey = () => toKey(new Date());
export const addDays = (k: DateKey, n: number): DateKey => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};
/** Inclusive list of the last `n` date keys ending at `end`. */
export const lastNDays = (n: number, end: DateKey = todayKey()): DateKey[] =>
  Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)));

/** Monday-first week containing `k`. */
export const weekOf = (k: DateKey): DateKey[] => {
  const d = fromKey(k);
  const offset = (d.getDay() + 6) % 7;
  const monday = addDays(k, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
};

const WEEKDAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const weekdayShort = (k: DateKey) => WEEKDAY_SHORT[fromKey(k).getDay()];

export const formatLongDate = (k: DateKey) =>
  new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(fromKey(k));

export const formatShortDate = (k: DateKey) =>
  new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric' }).format(fromKey(k));

export const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

export const greetingFor = (hour = new Date().getHours()) =>
  hour < 11 ? 'Buổi sáng an lành' : hour < 14 ? 'Buổi trưa nhẹ nhàng' : hour < 18 ? 'Buổi chiều hiệu quả' : 'Buổi tối thư thái';
