export type ModuleId =
  | 'today'
  | 'transformation'
  | 'running'
  | 'cooking'
  | 'finance'
  | 'work'
  | 'learning'
  | 'studio'
  | 'faith'
  | 'journal';

/** ISO calendar date, local time: YYYY-MM-DD */
export type DateKey = string;

export interface Task {
  id: string;
  title: string;
  /** null = inbox / unscheduled */
  date: DateKey | null;
  /** HH:mm — present for scheduled timeline items */
  time?: string;
  durationMin?: number;
  /** One of the day's "three important things" */
  priority: boolean;
  done: boolean;
  module: ModuleId;
  createdAt: number;
}

interface EntryBase {
  id: string;
  date: DateKey;
  createdAt: number;
  note?: string;
}

export type Entry =
  | (EntryBase & { kind: 'weight'; kg: number })
  | (EntryBase & { kind: 'run'; km: number; minutes: number })
  | (EntryBase & { kind: 'workout'; title: string; minutes: number })
  | (EntryBase & { kind: 'focus'; module: 'work' | 'learning' | 'studio' | 'faith'; minutes: number; title?: string })
  | (EntryBase & { kind: 'money'; direction: 'in' | 'out'; amount: number; category: string })
  | (EntryBase & {
      kind: 'meal';
      title: string;
      slot: MealSlot;
      planned: boolean;
      kcal?: number;
      /** downscaled JPEG data URL, captured by the user */
      photo?: string;
    })
  | (EntryBase & { kind: 'journal'; text: string; mood?: 1 | 2 | 3 | 4 | 5 });

export type EntryKind = Entry['kind'];
/** Entry input without generated fields (distributes over the union). */
export type NewEntry = Entry extends infer E ? (E extends Entry ? Omit<E, 'id' | 'createdAt'> : never) : never;
export type EntryOf<K extends EntryKind> = Extract<Entry, { kind: K }>;

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type ThemePref = 'system' | 'light' | 'dark';

export interface Settings {
  name: string;
  startWeightKg?: number;
  targetWeightKg?: number;
  weeklyRunKm: number;
  dailyMoveMin: number;
  dailyFocusMin: number;
  weeklyStudyHours: number;
  monthlyBudget: number;
}

export interface Db {
  version: 1;
  settings: Settings;
  tasks: Task[];
  entries: Entry[];
}

export const DEFAULT_SETTINGS: Settings = {
  name: 'Dương',
  weeklyRunKm: 20,
  dailyMoveMin: 45,
  dailyFocusMin: 180,
  weeklyStudyHours: 7,
  monthlyBudget: 15_000_000,
};

export const emptyDb = (): Db => ({ version: 1, settings: { ...DEFAULT_SETTINGS }, tasks: [], entries: [] });
