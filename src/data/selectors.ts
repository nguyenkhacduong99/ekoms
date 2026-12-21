import type { DateKey, Db, Entry, EntryKind, EntryOf, Task } from './types';
import { lastNDays, minutesOf, todayKey, weekOf } from '../lib/date';

export const entriesOf = <K extends EntryKind>(db: Db, kind: K): EntryOf<K>[] =>
  db.entries.filter((e): e is EntryOf<K> => e.kind === kind);

const byDateAsc = (a: Entry, b: Entry) => (a.date === b.date ? a.createdAt - b.createdAt : a.date < b.date ? -1 : 1);

export const tasksOn = (db: Db, date: DateKey) => db.tasks.filter((t) => t.date === date);

export const scheduleOn = (db: Db, date: DateKey) =>
  tasksOn(db, date)
    .filter((t): t is Task & { time: string } => !!t.time)
    .sort((a, b) => minutesOf(a.time) - minutesOf(b.time));

export const prioritiesOn = (db: Db, date: DateKey) =>
  tasksOn(db, date)
    .filter((t) => t.priority)
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, 3);

export const inbox = (db: Db) => db.tasks.filter((t) => !t.date && !t.done);

/* ---------------------------- Transformation ---------------------------- */
export function weightSeries(db: Db, days = 90) {
  const from = lastNDays(days)[0];
  // last reading per day
  const map = new Map<DateKey, number>();
  entriesOf(db, 'weight')
    .filter((e) => e.date >= from)
    .sort(byDateAsc)
    .forEach((e) => map.set(e.date, e.kg));
  return [...map.entries()].map(([date, kg]) => ({ date, value: kg }));
}

export function transformation(db: Db) {
  const all = entriesOf(db, 'weight').sort(byDateAsc);
  const current = all.at(-1)?.kg;
  const start = db.settings.startWeightKg ?? all[0]?.kg;
  const target = db.settings.targetWeightKg;
  let progress: number | undefined;
  if (current !== undefined && start !== undefined && target !== undefined && start !== target) {
    progress = Math.min(1, Math.max(0, (start - current) / (start - target)));
  }
  const weekAgo = all.filter((e) => e.date <= lastNDays(8)[0]).at(-1)?.kg;
  return { current, start, target, progress, deltaWeek: current !== undefined && weekAgo !== undefined ? current - weekAgo : undefined, count: all.length };
}

/* ------------------------------- Activity ------------------------------- */
export const moveMinutesOn = (db: Db, date: DateKey) =>
  db.entries.reduce((sum, e) => (e.date === date && (e.kind === 'run' || e.kind === 'workout') ? sum + e.minutes : sum), 0);

export const focusMinutesOn = (db: Db, date: DateKey) =>
  db.entries.reduce((sum, e) => (e.date === date && e.kind === 'focus' ? sum + e.minutes : sum), 0);

export const runKmOn = (db: Db, date: DateKey) =>
  db.entries.reduce((sum, e) => (e.date === date && e.kind === 'run' ? sum + e.km : sum), 0);

export function weekRun(db: Db, anchor: DateKey = todayKey()) {
  const days = weekOf(anchor);
  const perDay = days.map((d) => ({ date: d, value: runKmOn(db, d) }));
  const runs = entriesOf(db, 'run').filter((e) => days.includes(e.date));
  const km = runs.reduce((s, r) => s + r.km, 0);
  const minutes = runs.reduce((s, r) => s + r.minutes, 0);
  return { perDay, km, minutes, count: runs.length };
}

export function dailyRings(db: Db, date: DateKey = todayKey()) {
  const tasks = tasksOn(db, date);
  const done = tasks.filter((t) => t.done).length;
  const move = moveMinutesOn(db, date);
  const focus = focusMinutesOn(db, date);
  return {
    tasks: { value: done, goal: tasks.length, ratio: tasks.length ? done / tasks.length : 0 },
    move: { value: move, goal: db.settings.dailyMoveMin, ratio: move / db.settings.dailyMoveMin },
    focus: { value: focus, goal: db.settings.dailyFocusMin, ratio: focus / db.settings.dailyFocusMin },
  };
}

/* -------------------------------- Meals --------------------------------- */
const SLOT_ORDER = { breakfast: 0, lunch: 1, snack: 2, dinner: 3 } as const;
const SLOT_END_HOUR = { breakfast: 10, lunch: 14, snack: 17, dinner: 22 } as const;
export function nextPlannedMeal(db: Db, date: DateKey = todayKey(), hour = new Date().getHours()) {
  const meals = entriesOf(db, 'meal')
    .filter((m) => m.date === date && m.planned)
    .sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
  return meals.find((m) => SLOT_END_HOUR[m.slot] > hour) ?? meals.at(-1);
}

/* ------------------------------- Finance -------------------------------- */
export function monthMoney(db: Db, anchor: DateKey = todayKey()) {
  const prefix = anchor.slice(0, 7);
  const items = entriesOf(db, 'money').filter((e) => e.date.startsWith(prefix));
  const spent = items.filter((e) => e.direction === 'out').reduce((s, e) => s + e.amount, 0);
  const income = items.filter((e) => e.direction === 'in').reduce((s, e) => s + e.amount, 0);
  const byCategory = new Map<string, number>();
  items.filter((e) => e.direction === 'out').forEach((e) => byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount));
  return { spent, income, balance: income - spent, budget: db.settings.monthlyBudget, byCategory: [...byCategory.entries()].sort((a, b) => b[1] - a[1]) };
}

export const dailySpend = (db: Db, days: DateKey[]) =>
  days.map((d) => ({
    date: d,
    value: entriesOf(db, 'money').filter((e) => e.date === d && e.direction === 'out').reduce((s, e) => s + e.amount, 0),
  }));

/* ------------------------------- Focus ---------------------------------- */
export const focusSeries = (db: Db, module: 'work' | 'learning' | 'studio' | 'faith', days: DateKey[]) =>
  days.map((d) => ({
    date: d,
    value: entriesOf(db, 'focus').filter((e) => e.date === d && e.module === module).reduce((s, e) => s + e.minutes, 0),
  }));

export const moveSeries = (db: Db, days: DateKey[]) => days.map((d) => ({ date: d, value: moveMinutesOn(db, d) }));

export const recentEntries = (db: Db, filter: (e: Entry) => boolean, limit = 20) =>
  db.entries.filter(filter).sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1)).slice(0, limit);
