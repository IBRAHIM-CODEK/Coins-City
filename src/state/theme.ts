import { useEffect, useSyncExternalStore } from 'react';

export type ThemePref = 'system' | 'light' | 'dark';
const STORAGE_KEY = 'coins-city-theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === 'light' || v === 'dark' || v === 'system') return v;
  } catch {
    /* storage blocked */
  }
  return 'system';
}

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  const m = media();
  m.addEventListener('change', cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    m.removeEventListener('change', cb);
    window.removeEventListener('storage', cb);
  };
}

function setPref(pref: ThemePref) {
  try {
    if (pref === 'system') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    /* storage blocked */
  }
  listeners.forEach((cb) => cb());
}

const noSubscribe = () => () => {};

/**
 * Follows the system light/dark setting by default; the user can pin light or dark.
 *
 * The page is pre-rendered to static HTML at build time, where there's no window or storage.
 * The server values below are used for that render and during hydration; React then
 * re-renders with the real values. public/theme-init.js has already set the theme before
 * first paint, so the page is only touched once the real values are known.
 */
export function useTheme() {
  const pref = useSyncExternalStore(subscribe, readPref, () => 'system' as const);
  const systemDark = useSyncExternalStore(subscribe, () => media().matches, () => false);
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const theme = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;

  useEffect(() => {
    if (hydrated) document.documentElement.dataset.theme = theme;
  }, [theme, hydrated]);

  return { pref, setPref, theme };
}
