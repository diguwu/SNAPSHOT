import React from 'react';
import { MoonIcon, SunIcon } from './Icons';

/**
 * Reusable dynamic Light/Dark theme switch button rendering a Sun or Moon icon.
 */
function ThemeToggle({ theme, onToggle, className = '' }) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`theme-toggle ${className}`.trim()}
    >
      <span className="theme-toggle__icon" key={theme}>
        {isDark ? <SunIcon /> : <MoonIcon />}
      </span>
      <span className="theme-toggle__label">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
}

export default ThemeToggle;
