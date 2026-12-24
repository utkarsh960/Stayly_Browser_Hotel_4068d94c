import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface UIValue {
  paletteOpen: boolean;
  conciergeOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  setConciergeOpen: (v: boolean) => void;
}

const UIContext = createContext<UIValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const value = useMemo(
    () => ({ paletteOpen, conciergeOpen, setPaletteOpen, setConciergeOpen }),
    [paletteOpen, conciergeOpen]
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI(): UIValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside UIProvider');
  return ctx;
}
