import { useSyncExternalStore } from 'react';

function subscribe(callback: () => void, query: string) {
  const mql = window.matchMedia(query);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

export function useMediaQuery(query: string): boolean {
  const matches = useSyncExternalStore(
    (callback) => subscribe(callback, query),
    () => window.matchMedia(query).matches,
    () => false,
  );
  return matches;
}
