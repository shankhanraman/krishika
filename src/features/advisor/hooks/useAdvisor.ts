import { useRef, useState } from 'react';
import type { Answer, Hit, Lang, Mode, Query, View } from '../../../types';
import { cancelListening, listen, speak, stopListening, stopSpeaking } from '../../voice';
import { decide, lookup } from '../services/retrieve';
import { generate, storedText } from '../services/generate';
import type { FallbackKind } from '../components/Fallback';

const MESSAGES: Record<string, string> = {
  network: 'No internet. Pick your crop. / Internet nahi hai, fasal chunein',
  'not-allowed': 'Microphone is blocked. Type or pick your crop.',
  'service-not-allowed': 'Microphone is blocked. Type or pick your crop.',
};

/** All screen state for the single page: which view, the transcript, the answer and the audio. */
export function useAdvisor({ mode, lang, markOffline }: { mode: Mode; lang: Lang; markOffline: () => void }) {
  const [view, setView] = useState<View>('home');
  const [crop, setCrop] = useState<string>('');
  const [transcript, setTranscript] = useState('');
  const [answer, setAnswer] = useState<Answer>();
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [fallbackKind, setFallbackKind] = useState<FallbackKind>('fallback');
  const [notice, setNotice] = useState('');
  const request = useRef(0);

  // Switching the language control re-shows the stored card answer in that language.
  const shown =
    answer && answer.lang !== lang
      ? { ...answer, lang, text: storedText(answer.cards[0], lang), usedLLM: false }
      : answer;

  const go = (v: View) => {
    request.current++;
    stopSpeaking();
    setSpeaking(false);
    setLoading(false);
    setView(v);
    window.scrollTo(0, 0);
  };

  const play = async (a: Answer) => {
    setSpeaking(true);
    const how = await speak(a);
    setSpeaking(false);
    setNoVoice(how === 'text-only');
  };

  const showAnswer = async (q: Query, hits: Hit[]) => {
    go('answer');
    const id = request.current;
    setNoVoice(false);
    const stored = await generate(q, hits, 'offline', lang);
    setAnswer(stored); // stored answer on screen at once
    if (mode === 'online' && q.via !== 'picker') {
      setLoading(true);
      const online = await generate(q, hits, mode, lang, markOffline);
      if (id !== request.current) return;
      setLoading(false);
      setAnswer(online);
      return play(online);
    }
    return play(stored);
  };

  const ask = (text: string, via: 'voice' | 'text') => {
    setNotice('');
    const d = decide(text);
    if (d.kind === 'answer') return showAnswer({ text, via }, d.hits);
    if (d.kind === 'pick_symptom') {
      setCrop(d.crop);
      return go('symptoms');
    }
    setFallbackKind(d.kind);
    go('fallback');
  };

  const startListening = () => {
    setTranscript('');
    setNotice('');
    go('listening');
    listen({ lang: 'hi-IN', onInterim: setTranscript })
      .then((t) => {
        setTranscript(t);
        setView('confirm');
      })
      .catch((err: string) => {
        if (err === 'aborted') return;
        if (err === 'network') markOffline();
        setNotice(MESSAGES[err] ?? 'Could not hear you. Pick your crop.');
        go('home');
        requestAnimationFrame(() => document.getElementById('pick-crop')?.scrollIntoView({ block: 'center' }));
      });
  };

  return {
    view,
    crop,
    transcript,
    answer: shown,
    loading,
    speaking,
    noVoice,
    fallbackKind,
    notice,
    startListening,
    stop: stopListening,
    cancel: () => {
      cancelListening();
      go('home');
    },
    confirm: () => ask(transcript, 'voice'),
    retry: startListening,
    submitText: (text: string) => {
      if (text.trim()) ask(text.trim(), 'text');
    },
    pickCrop: (c: string) => {
      setCrop(c);
      go('symptoms');
    },
    /** `c` overrides the picked crop, e.g. 'general' for the "Any crop" chips. */
    pickSymptom: (symptomId: string, c = crop) => {
      const card = lookup(c, symptomId);
      if (card) showAnswer({ text: '', via: 'picker', crop: c, symptomId }, [{ card, score: 0 }]);
    },
    replay: () => {
      if (shown) {
        stopSpeaking();
        play(shown);
      }
    },
    home: () => go('home'),
  };
}
