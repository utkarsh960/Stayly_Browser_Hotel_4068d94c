import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR';

export const CURRENCIES: { code: Currency; symbol: string; rate: number }[] = [
  { code: 'USD', symbol: '$', rate: 1 },
  { code: 'EUR', symbol: 'EUR', rate: 0.92 },
  { code: 'GBP', symbol: 'GBP', rate: 0.79 },
  { code: 'INR', symbol: 'INR', rate: 83.2 },
];

const KEY = 'stayly.prefs.v2';
const MAX_COMPARE = 3;

interface Stored {
  theme: Theme;
  currency: Currency;
  saved: string[];
  recent: string[];
}

interface PrefsValue extends Stored {
  compare: string[];
  resolvedDark: boolean;
  setTheme: (t: Theme) => void;
  setCurrency: (c: Currency) => void;
  toggleSaved: (id: string) => void;
  toggleCompare: (id: string) => boolean;
  clearCompare: () => void;
  pushRecent: (id: string) => void;
}

const PrefsContext = createContext<PrefsValue | null>(null);

function load(): Stored {
  const fallback: Stored = { theme: 'system', currency: 'USD', saved: [], recent: [] };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { ...fallback, ...JSON.parse(raw) };
  } catch {
    // storage unavailable
  }
  return fallback;
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Stored>(load);
  const [compare, setCompare] = useState<string[]>([]);
  const [systemDark, setSystemDark] = useState(() => {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    } catch {
      return undefined;
    }
  }, []);

  const resolvedDark = state.theme === 'dark' || (state.theme === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedDark);
  }, [resolvedDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const setTheme = useCallback((theme: Theme) => setState((s) => ({ ...s, theme })), []);
  const setCurrency = useCallback((currency: Currency) => setState((s) => ({ ...s, currency })), []);
  const toggleSaved = useCallback(
    (id: string) =>
      setState((s) => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved] })),
    []
  );
  const pushRecent = useCallback(
    (id: string) => setState((s) => (s.recent[0] === id ? s : { ...s, recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 6) })),
    []
  );
  const toggleCompare = useCallback(
    (id: string) => {
      if (compare.includes(id)) {
        setCompare((c) => c.filter((x) => x !== id));
        return true;
      }
      if (compare.length >= MAX_COMPARE) return false;
      setCompare((c) => [...c, id]);
      return true;
    },
    [compare]
  );
  const clearCompare = useCallback(() => setCompare([]), []);

  const value = useMemo<PrefsValue>(
    () => ({ ...state, compare, resolvedDark, setTheme, setCurrency, toggleSaved, toggleCompare, clearCompare, pushRecent }),
    [state, compare, resolvedDark, setTheme, setCurrency, toggleSaved, toggleCompare, clearCompare, pushRecent]
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}

// Short price label for tight spaces such as calendar cells ("1.2K").
export function useCompactMoney() {
  const { currency } = usePrefs();
  return useCallback(
    (usd: number) => {
      const rate = CURRENCIES.find((c) => c.code === currency)?.rate ?? 1;
      const v = usd * rate;
      return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v);
    },
    [currency]
  );
}

// All prices are stored in USD and converted for display.
export function useMoney() {
  const { currency } = usePrefs();
  return useCallback(
    (usd: number) => {
      const rate = CURRENCIES.find((c) => c.code === currency)?.rate ?? 1;
      const v = Math.round(usd * rate * 100) / 100;
      return v.toLocaleString('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
        maximumFractionDigits: 2,
      });
    },
    [currency]
  );
}
