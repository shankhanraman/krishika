import type { Answer } from '../../../types';

let audio: HTMLAudioElement | null = null;

async function pickVoice(): Promise<SpeechSynthesisVoice | undefined> {
  if (typeof speechSynthesis === 'undefined') return undefined;
  let voices = speechSynthesis.getVoices();
  if (!voices.length) {
    await new Promise((r) => {
      speechSynthesis.addEventListener('voiceschanged', r, { once: true });
      setTimeout(r, 1500); // some phones never fire voiceschanged
    });
    voices = speechSynthesis.getVoices();
  }
  const lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-');
  return voices.find((v) => lang(v) === 'en-IN') ?? voices.find((v) => lang(v).startsWith('en'));
}

/** Clip, else an English voice, else text only. Resolves when playback ends. Call only from a tap. */
export async function speak(a: Answer): Promise<'clip' | 'voice' | 'text-only'> {
  stopSpeaking();
  if (a.audioUrl) {
    try {
      const el = new Audio(a.audioUrl);
      audio = el;
      await el.play();
      await new Promise<void>((r) => {
        el.onended = el.onpause = () => r();
      });
      return 'clip';
    } catch {
      /* fall through to the voice */
    }
  }
  const voice = await pickVoice();
  if (!voice) return 'text-only';
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(a.text);
    u.voice = voice;
    u.lang = voice.lang;
    u.onend = u.onerror = () => resolve('voice');
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking(): void {
  audio?.pause();
  audio = null;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
