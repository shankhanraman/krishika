import { useCallback, useEffect, useState } from 'react';
import type { Mode } from '../types';
import { checkHealth } from '../services/api';

/** Mode from a /api/health ping, not navigator.onLine alone. markOffline() is for speech or API network failures. */
export function useOnlineStatus(): [Mode, () => void] {
  const [mode, setMode] = useState<Mode>(navigator.onLine ? 'online' : 'offline');
  useEffect(() => {
    const check = () => checkHealth().then((ok) => setMode(ok ? 'online' : 'offline'));
    const off = () => setMode('offline');
    check();
    window.addEventListener('online', check);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', check);
      window.removeEventListener('offline', off);
    };
  }, []);
  return [mode, useCallback(() => setMode('offline'), [])];
}
