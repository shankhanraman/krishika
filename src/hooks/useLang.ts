import { useState } from 'react';
import type { Lang } from '../types';

const KEY = 'krishika.lang';

/** Answer language, remembered on the phone. Defaults to English if storage is blocked. */
export function useLang(): [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem(KEY) === 'hinglish' ? 'hinglish' : 'en';
    } catch {
      return 'en';
    }
  });
  const set = (l: Lang) => {
    setLang(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* storage blocked: keep it for this visit only */
    }
  };
  return [lang, set];
}
