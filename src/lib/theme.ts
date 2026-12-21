import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { ThemePref } from '../data/types';

const KEY = 'ekoms-theme';
const listeners = new Set<() => void>();
const mq = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;

const readPref = (): ThemePref => {
  try { return (localStorage.getItem(KEY) as ThemePref) || 'system'; } catch { return 'system'; }
};
const resolve = (p: ThemePref) => (p === 'system' ? (mq?.matches ? 'dark' : 'light') : p);

function apply(p: ThemePref) {
  const t = resolve(p);
  document.documentElement.dataset.theme = t;
  // keep the iOS/Android status bar tint in sync with the in-app theme
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', t === 'dark' ? '#101D1A' : '#F8F6EF'));
}

mq?.addEventListener('change', () => { if (readPref() === 'system') { apply('system'); listeners.forEach((l) => l()); } });

export function useTheme() {
  const pref = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, readPref);
  useEffect(() => apply(pref), [pref]);
  const setPref = useCallback((p: ThemePref) => {
    try { localStorage.setItem(KEY, p); } catch { /* storage unavailable: theme still applies for this session */ }
    apply(p);
    listeners.forEach((l) => l());
  }, []);
  const toggle = useCallback(() => setPref(resolve(readPref()) === 'dark' ? 'light' : 'dark'), [setPref]);
  return { pref, resolved: resolve(pref), setPref, toggle };
}
