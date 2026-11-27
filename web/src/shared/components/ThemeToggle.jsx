import { useDarkMode } from '../context/DarkModeContext';

// --- Theme toggle button ---
// Cycles through system -> light -> dark -> system on each click.
// Shows sun icon in dark mode, moon icon in light mode/system.
// When compact=true, uses the small icon-button style (matches mobile search/bell).
export default function ThemeToggle({ compact = false }) {
  const { theme, resolvedTheme, setTheme } = useDarkMode();

  // Cycle order: system -> light -> dark -> system
  const cycleOrder = ['system', 'light', 'dark'];
  const currentIndex = cycleOrder.indexOf(theme);
  const nextTheme = cycleOrder[(currentIndex + 1) % cycleOrder.length];

  const handleClick = () => {
    setTheme(nextTheme);
  };

  // Sun icon (shown when dark mode is active)
  const sunIcon = (
    <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
      <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );

  // Moon icon (shown when light mode is active)
  const moonIcon = (
    <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
      <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  );

  // Computer icon (shown when following system preference)
  const systemIcon = (
    <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
      <path d="M10 20v4h14v-4h-14z" />
      <path d="M14 2a4 4 0 014 4h2a6 6 0 00-6-6H8a6 6 0 00-6 6h2a4 4 0 014-4z" />
      <path d="M18.6 10.4c1.12 1.197 1.8 2.765 1.8 4.4v6h-14v-6c0-1.635.68-3.203 1.8-4.4" />
    </svg>
  );

  // Label for each theme
  const labels = { system: 'System', light: 'Light', dark: 'Dark' };

  // Pick icon based on resolved theme
  const icon = resolvedTheme === 'dark' ? sunIcon : theme === 'system' ? systemIcon : moonIcon;

  // Button style: compact matches mobile search/bell icons (w-8 h-8 bg-gray-700);
  // default is the larger transparent style used on desktop.
  const baseClasses = compact
    ? 'w-8 h-8 rounded-full bg-gray-700 text-accent flex items-center justify-center hover:bg-gray-600 transition-colors'
    : 'w-10 h-10 rounded-full bg-transparent border-none text-accent hover:text-white hover:bg-gray-800 transition-all duration-200 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2';

  return (
    <button
      onClick={handleClick}
      aria-label={`Switch theme (currently ${labels[theme]})`}
      title={`Theme: ${labels[theme]} (click to switch to ${labels[nextTheme]}))`}
      className={baseClasses}
    >
      {icon}
      <span className="sr-only">{labels[theme]} mode</span>
    </button>
  );
}

