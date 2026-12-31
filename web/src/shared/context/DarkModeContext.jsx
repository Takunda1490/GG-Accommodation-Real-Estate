/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState, useCallback } from 'react';

// --- Theme types (documentation only, not enforced at runtime) ---
// 'light' = light mode, 'dark' = dark mode, 'system' = follow OS preference

const ThemeContext = createContext(undefined);

// Get the system preference from matchMedia
const getSystemTheme = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// Resolve the actual theme from the stored theme and system preference
const resolveTheme = (theme) => {
  if (theme === 'system') return getSystemTheme();
  return theme;
};

// Apply the resolved theme to the document element
const applyTheme = (resolved) => {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = resolved;
};

// --- DarkModeProvider component ---
export function DarkModeProvider({ children }) {
  // Load theme from localStorage, default to 'system'
  const [theme, setThemeState] = useState(() => {
    if (typeof window === 'undefined') return 'system';
    const stored = localStorage.getItem('gg-theme');
    return stored || 'system';
  });

  const [resolvedTheme, setResolvedTheme] = useState('light');

  // Resolve and apply theme whenever theme or system preference changes
  useEffect(() => {
    const resolved = resolveTheme(theme);
    setResolvedTheme(resolved);
    applyTheme(resolved);
  }, [theme]);

  // Listen for system preference changes when theme is 'system'
  useEffect(() => {
    if (theme !== 'system') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      setResolvedTheme(getSystemTheme());
      applyTheme(getSystemTheme());
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [theme]);

  // Persist theme to localStorage and apply it
  const setTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme);
    localStorage.setItem('gg-theme', nextTheme);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// --- Hook to consume dark mode context ---
export function useDarkMode() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useDarkMode must be used within DarkModeProvider');
  }
  return context;
}
