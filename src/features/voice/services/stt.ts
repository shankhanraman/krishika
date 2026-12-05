import { LISTEN_MAX_MS } from '../../../utils/constants';

// Web Speech API types are not in lib.dom; keep the surface we use.
interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

const ctor = (): RecognitionCtor | undefined => {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

let current: Recognition | null = null;

export function sttSupported(): boolean {
  return !!ctor();
}

/** Listen once. Resolves with the transcript; rejects with the recognition error code. Forced stop at maxMs. */
export function listen(opts: { lang: 'hi-IN'; maxMs?: number; onInterim?: (text: string) => void }): Promise<string> {
  return new Promise((resolve, reject) => {
    const Ctor = ctor();
    if (!Ctor) return reject('not-supported');
    const rec = new Ctor();
    current = rec;
    rec.lang = opts.lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let text = '';
    let error = '';
    const timer = setTimeout(() => rec.stop(), opts.maxMs ?? LISTEN_MAX_MS);
    rec.onresult = (e) => {
      text = Array.from(e.results, (r) => r[0].transcript)
        .join(' ')
        .trim();
      opts.onInterim?.(text);
    };
    rec.onerror = (e) => {
      error = e.error;
    };
    rec.onend = () => {
      clearTimeout(timer);
      current = null;
      if (error) reject(error);
      else if (text) resolve(text);
      else reject('no-speech');
    };
    rec.start();
  });
}

/** Stop and keep what was heard. */
export function stopListening(): void {
  current?.stop();
}
/** Stop and throw away what was heard (rejects with "aborted"). */
export function cancelListening(): void {
  current?.abort();
}
