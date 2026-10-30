import { useSyncExternalStore } from 'react';
import { browser } from 'wxt/browser';
import { MESSAGES } from './messages';

export const UI_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'zh-CN', label: '中文' },
  { code: 'es', label: 'Español' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
] as const;

export type UILanguageCode = (typeof UI_LANGUAGES)[number]['code'];

const STORAGE_KEY = 'mimik-ui-language';

function detectSystemLocale(): string {
  try {
    const navLang = typeof navigator !== 'undefined' ? navigator.language : '';
    if (navLang) {
      const lower = navLang.toLowerCase();
      if (lower.startsWith('id')) return 'id';
      if (lower.startsWith('zh')) return 'zh-CN';
      if (lower.startsWith('es')) return 'es';
      if (lower.startsWith('pt')) return 'pt-BR';
      if (lower.startsWith('fr')) return 'fr';
      if (lower.startsWith('de')) return 'de';
    }
    const uiLang = browser?.i18n?.getUILanguage?.();
    if (uiLang) {
      const lower = uiLang.toLowerCase();
      if (lower.startsWith('id')) return 'id';
      if (lower.startsWith('zh')) return 'zh-CN';
      if (lower.startsWith('es')) return 'es';
      if (lower.startsWith('pt')) return 'pt-BR';
      if (lower.startsWith('fr')) return 'fr';
      if (lower.startsWith('de')) return 'de';
    }
  } catch {
    // fallback
  }
  return 'en';
}

function getInitialLocale(): string {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && (stored in MESSAGES || stored === 'auto')) {
        return stored === 'auto' ? detectSystemLocale() : stored;
      }
    }
  } catch {
    // ignore
  }
  return detectSystemLocale();
}

let activeLocale = getInitialLocale();
let rawPreference = 'auto';

try {
  if (typeof localStorage !== 'undefined') {
    rawPreference = localStorage.getItem(STORAGE_KEY) || 'auto';
  }
} catch {
  // ignore
}

// Background / async storage sync
try {
  if (browser?.storage?.local) {
    browser.storage.local
      .get(['uiLanguage'])
      .then((res) => {
        if (res && typeof res.uiLanguage === 'string') {
          setLocaleInMemory(res.uiLanguage, false);
        }
      })
      .catch(() => {});
  }
} catch {
  // ignore
}

const listeners = new Set<() => void>();

function setLocaleInMemory(pref: string, notify = true) {
  rawPreference = pref;
  const resolved = pref === 'auto' ? detectSystemLocale() : pref;
  if (resolved in MESSAGES) {
    activeLocale = resolved;
  } else {
    activeLocale = 'en';
  }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, pref);
    }
  } catch {
    // ignore
  }
  if (notify) {
    listeners.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error('Error notifying i18n listener', err);
      }
    });
  }
}

// Listen to storage events across tabs
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      setLocaleInMemory(e.newValue);
    }
  });
}

// Broadcast channel for instantaneous cross-frame / sidepanel / fullview updates
let broadcastChannel: BroadcastChannel | null = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    broadcastChannel = new BroadcastChannel('mimik-ui-locale');
    broadcastChannel.onmessage = (e) => {
      if (e.data && typeof e.data.locale === 'string') {
        setLocaleInMemory(e.data.locale);
      }
    };
  }
} catch {
  // ignore
}

export function formatMessage(template: string, substitutions?: (string | number)[], count?: number): string {
  let message = template;
  if (substitutions && substitutions.length > 0) {
    message = message.replace(/\$(\d+)/g, (_, indexStr) => {
      const idx = Number(indexStr) - 1;
      return idx >= 0 && idx < substitutions.length ? String(substitutions[idx]) : `$${indexStr}`;
    });
  }
  if (count != null) {
    const plural = message.split(' | ');
    switch (plural.length) {
      case 1:
        return plural[0];
      case 2:
        return plural[count === 1 ? 0 : 1];
      case 3:
        return plural[count === 0 || count === 1 ? count : 2];
      default:
        return plural[0];
    }
  }
  return message;
}

export const i18n = {
  t(key: string, ...args: unknown[]): string {
    let sub: (string | number)[] | undefined;
    let count: number | undefined;

    args.forEach((arg, i) => {
      if (arg == null) {
        // null or undefined ignored
      } else if (typeof arg === 'number') {
        count = arg;
      } else if (Array.isArray(arg)) {
        sub = arg;
      } else {
        throw Error(`Unknown argument at index ${i}. Must be a number for pluralization or substitution array.`);
      }
    });

    if (count != null && sub == null) {
      sub = [count];
    }

    const normKey = key.replaceAll('.', '_');
    const dict = MESSAGES[activeLocale] || MESSAGES.en;
    let raw = dict?.[normKey];

    if (!raw && activeLocale !== 'en') {
      raw = MESSAGES.en?.[normKey];
    }

    if (!raw) {
      try {
        const browserMsg = (browser?.i18n?.getMessage as any)?.(normKey, sub?.map(String));
        if (browserMsg) return browserMsg;
      } catch {
        // ignore
      }
      return key;
    }

    return formatMessage(raw, sub, count);
  },

  getLocale(): string {
    return activeLocale;
  },

  getPreference(): string {
    return rawPreference;
  },

  setLocale(pref: string): void {
    setLocaleInMemory(pref, true);
    try {
      if (browser?.storage?.local) {
        browser.storage.local.set({ uiLanguage: pref }).catch(() => {});
      }
      broadcastChannel?.postMessage({ locale: pref });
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

export function useLocale(): string {
  return useSyncExternalStore(i18n.subscribe, i18n.getLocale, () => 'en');
}

export function useI18n() {
  const locale = useLocale();
  return {
    t: i18n.t,
    locale,
    setLocale: i18n.setLocale,
    preference: i18n.getPreference(),
  };
}

export default i18n;
