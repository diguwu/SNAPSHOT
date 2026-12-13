import { useEffect, useState } from 'react';

/**
 * Custom React Hook synchronizing state with window.localStorage.
 * Safely falls back to initialValue if storage is unavailable or malformed.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore quota or private-browsing storage errors.
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
