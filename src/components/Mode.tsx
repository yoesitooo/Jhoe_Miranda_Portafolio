import { createContext, useContext, useState, type ReactNode } from 'react';

type Mode = 'experience' | 'professional';
const key = 'portfolio.mode';
const ModeContext = createContext<{ mode: Mode; setMode: (mode: Mode) => void } | null>(null);

function initialMode(): Mode {
  try {
    if (localStorage.getItem(key) === 'professional') return 'professional';
  } catch {
    // Private browsing can disable storage entirely.
  }
  return 'experience';
}

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, select] = useState(initialMode);
  function setMode(value: Mode) {
    select(value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // Keep the current choice in memory across routes.
    }
  }
  return <ModeContext.Provider value={{ mode, setMode }}>{children}</ModeContext.Provider>;
}

export function useMode() {
  const value = useContext(ModeContext);
  if (!value) throw new Error('useMode requires ModeProvider');
  return value;
}
