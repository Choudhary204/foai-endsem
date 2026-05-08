import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { saveToStorage, getFromStorage, storageKeys } from '../utils/localStorage';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    const saved = getFromStorage(storageKeys.THEME);
    if (saved !== null) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveToStorage(storageKeys.THEME, isDark);
  }, [isDark]);

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
      aria-label="Toggle Theme"
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
