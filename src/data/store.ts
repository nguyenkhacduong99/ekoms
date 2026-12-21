/**
 * Local-first store. The user's data lives in IndexedDB on the device;
 * there is no server. State is exposed through useSyncExternalStore so every
 * screen re-renders from one source of truth.
 *
 * Status lifecycle: 'loading' → 'ready' | 'error'. Screens render skeletons
 * while loading and an ErrorState (with retry) on error.
 */
import { get, set } from 'idb-keyval';
import { useSyncExternalStore } from 'react';
import { emptyDb, DEFAULT_SETTINGS, type Db, type Entry, type NewEntry, type Settings, type Task } from './types';
import { uid } from '../lib/format';

const KEY = 'ekoms-db-v1';

export type StoreStatus = 'loading' | 'ready' | 'error';
export interface StoreState {
  status: StoreStatus;
  error?: string;
  /** true when running on a dev fixture: nothing is persisted */
  ephemeral: boolean;
  db: Db;
}

let state: StoreState = { status: 'loading', ephemeral: false, db: emptyDb() };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const setState = (patch: Partial<StoreState>) => {
  state = { ...state, ...patch };
  emit();
};

let saveTimer: ReturnType<typeof setTimeout> | undefined;
const persist = () => {
  if (state.ephemeral) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    set(KEY, state.db).catch((e) => setState({ error: `Không thể lưu dữ liệu: ${String(e)}` }));
  }, 150);
};

const commit = (next: Db) => {
  setState({ db: next });
  persist();
};

export function isDb(x: unknown): x is Db {
  if (!x || typeof x !== 'object') return false;
  const d = x as Partial<Db>;
  return d.version === 1 && Array.isArray(d.tasks) && Array.isArray(d.entries) && typeof d.settings === 'object';
}

const normalize = (d: Db): Db => ({ ...d, settings: { ...DEFAULT_SETTINGS, ...d.settings } });

export async function hydrate() {
  setState({ status: 'loading', error: undefined });
  try {
    if (import.meta.env.DEV) {
      const fixture = new URLSearchParams(location.search).get('fixture');
      if (fixture) {
        const { buildReviewFixture } = await import('./fixtures/review');
        setState({ status: 'ready', ephemeral: true, db: fixture === 'empty' ? emptyDb() : buildReviewFixture() });
        return;
      }
    }
    const stored = await get(KEY);
    setState({ status: 'ready', db: isDb(stored) ? normalize(stored) : emptyDb() });
  } catch (e) {
    setState({ status: 'error', error: e instanceof Error ? e.message : String(e) });
  }
}

/** Continue without persistence when IndexedDB is unavailable (e.g. some private modes). */
export function continueWithoutSaving() {
  setState({ status: 'ready', ephemeral: true, error: undefined });
}

export const getState = () => state;
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore<T>(selector: (s: StoreState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}
export const useDb = () => useStore((s) => s.db);

/* ------------------------------- Actions ------------------------------- */

export const actions = {
  addTask(input: Omit<Task, 'id' | 'createdAt' | 'done'> & { done?: boolean }) {
    const task: Task = { done: false, ...input, id: uid(), createdAt: Date.now() };
    commit({ ...state.db, tasks: [...state.db.tasks, task] });
    return task;
  },
  updateTask(id: string, patch: Partial<Task>) {
    commit({ ...state.db, tasks: state.db.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) });
  },
  toggleTask(id: string) {
    commit({ ...state.db, tasks: state.db.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) });
  },
  restoreTask(task: Task) {
    commit({ ...state.db, tasks: [...state.db.tasks.filter((t) => t.id !== task.id), task] });
  },
  deleteTask(id: string) {
    commit({ ...state.db, tasks: state.db.tasks.filter((t) => t.id !== id) });
  },
  addEntry(input: NewEntry) {
    const entry = { ...input, id: uid(), createdAt: Date.now() } as Entry;
    commit({ ...state.db, entries: [...state.db.entries, entry] });
    return entry;
  },
  updateEntry(id: string, patch: Partial<Entry>) {
    commit({ ...state.db, entries: state.db.entries.map((e) => (e.id === id ? ({ ...e, ...patch } as Entry) : e)) });
  },
  restoreEntry(entry: Entry) {
    commit({ ...state.db, entries: [...state.db.entries.filter((e) => e.id !== entry.id), entry] });
  },
  deleteEntry(id: string) {
    commit({ ...state.db, entries: state.db.entries.filter((e) => e.id !== id) });
  },
  updateSettings(patch: Partial<Settings>) {
    commit({ ...state.db, settings: { ...state.db.settings, ...patch } });
  },
  importDb(db: Db) {
    commit(normalize(db));
  },
  exportJson() {
    return JSON.stringify(state.db, null, 2);
  },
  reset() {
    commit(emptyDb());
  },
};
