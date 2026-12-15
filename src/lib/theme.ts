import { useSyncExternalStore } from 'react';
import { browser } from 'wxt/browser';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'mimik-ui-theme';
const CHANNEL_NAME = 'mimik-ui-theme';

export function normalizeThemePreference(value: unknown): ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
}

function systemPrefersDark(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;
  } catch {
    return false;
  }
}

export function resolveTheme(preference: ThemePreference, prefersDark = systemPrefersDark()): ResolvedTheme {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return prefersDark ? 'dark' : 'light';
}

function readCachedPreference(): ThemePreference {
  try {
    if (typeof localStorage !== 'undefined') {
      return normalizeThemePreference(localStorage.getItem(STORAGE_KEY));
    }
  } catch {
    // ignore
  }
  return 'system';
}

function applyThemeToDocument(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;
}

let currentPreference: ThemePreference = readCachedPreference();
let currentResolved: ResolvedTheme = resolveTheme(currentPreference);
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    try {
      listener();
    } catch {
      // ignore
    }
  }
}

function setPreferenceInMemory(pref: ThemePreference, shouldNotify = true) {
  const nextResolved = resolveTheme(pref);
  const changed = pref !== currentPreference || nextResolved !== currentResolved;
  currentPreference = pref;
  currentResolved = nextResolved;
  applyThemeToDocument(nextResolved);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, pref);
    }
  } catch {
    // ignore
  }
  if (shouldNotify && changed) notify();
}

let initialized = false;
let broadcastChannel: BroadcastChannel | null = null;

export function initTheme(): void {
  applyThemeToDocument(currentResolved);
  if (initialized) return;
  initialized = true;

  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      const onMediaChange = () => {
        if (currentPreference === 'system') {
          setPreferenceInMemory('system', true);
        }
      };
      mql.addEventListener?.('change', onMediaChange);
    }
  } catch {
    // ignore
  }

  try {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          setPreferenceInMemory(normalizeThemePreference(e.newValue), true);
        }
      });
    }
  } catch {
    // ignore
  }

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
      broadcastChannel.onmessage = (e) => {
        if (e.data && typeof e.data.theme === 'string') {
          setPreferenceInMemory(normalizeThemePreference(e.data.theme), true);
        }
      };
    }
  } catch {
    // ignore
  }

  try {
    if (browser?.storage?.local) {
      browser.storage.local
        .get(['uiTheme'])
        .then((res) => {
          if (res && typeof res.uiTheme === 'string') {
            setPreferenceInMemory(normalizeThemePreference(res.uiTheme), true);
          }
        })
        .catch(() => {});
    }
  } catch {
    // ignore
  }
}

export const theme = {
  getPreference(): ThemePreference {
    return currentPreference;
  },

  getResolved(): ResolvedTheme {
    return currentResolved;
  },

  setPreference(pref: ThemePreference): void {
    const normalized = normalizeThemePreference(pref);
    setPreferenceInMemory(normalized, true);
    try {
      if (browser?.storage?.local) {
        browser.storage.local.set({ uiTheme: normalized }).catch(() => {});
      }
      broadcastChannel?.postMessage({ theme: normalized });
    } catch {
      // ignore
    }
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useTheme() {
  const preference = useSyncExternalStore(theme.subscribe, theme.getPreference, () => 'system' as ThemePreference);
  const resolved = useSyncExternalStore(theme.subscribe, theme.getResolved, () => 'light' as ResolvedTheme);
  return {
    preference,
    resolved,
    setTheme: theme.setPreference,
  };
}
