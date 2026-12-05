import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, ChevronLeft } from '../../components/common/Button/Button';
import { Mascot } from '../../components/common/Mascot/Mascot';
import { SegmentedControl } from '../../components/common/SegmentedControl/SegmentedControl';
import { Footer } from '../../components/layout/Footer/Footer';
import { Header } from '../../components/layout/Header/Header';
import { AnswerCard, CropPicker, Fallback, SymptomPicker, symptomsFor, useAdvisor } from '../../features/advisor';
import { DisabledMic, ListeningView, MicButton, sttSupported } from '../../features/voice';
import { useLang } from '../../hooks/useLang';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import type { Lang } from '../../types';
import styles from './Home.module.css';

// "Any crop" chips open the general cards directly, like the symptom picker.
const ANY_CROP = [
  ['yellow_leaves', 'Yellow leaves'],
  ['wilting', 'Wilting plants'],
  ['poisoning', 'Pesticide poisoning'],
] as const;

const LANG_OPTIONS: { value: Lang; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'hinglish', label: 'Hinglish' },
];

export function Home() {
  const [mode, markOffline] = useOnlineStatus();
  const [lang, setLang] = useLang();
  const a = useAdvisor({ mode, lang, markOffline });
  const [text, setText] = useState('');
  const canSpeak = sttSupported();
  const screen = useRef<HTMLDivElement>(null);
  const shownView = useRef(a.view);
  const focusPending = useRef(false);

  // Move focus to the new screen's heading so screen readers start there, not on a removed element.
  // Runs after every render: the answer view's heading appears one render after the view changes.
  useEffect(() => {
    if (shownView.current !== a.view) {
      shownView.current = a.view;
      focusPending.current = true;
    }
    const heading = focusPending.current && screen.current?.querySelector<HTMLElement>('h2');
    if (heading) {
      focusPending.current = false;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  });
  const back = (
    <Button variant="back" onClick={a.home} icon={<ChevronLeft />}>
      Back
    </Button>
  );
  const langControl = (
    <SegmentedControl label="Answer language" value={lang} options={LANG_OPTIONS} onChange={setLang} />
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    a.submitText(text);
    setText('');
  };

  const textBox = (
    <form className={styles.textRow} onSubmit={submit}>
      <label htmlFor="question" className="visually-hidden">
        Type your question
      </label>
      <input
        id="question"
        className={styles.input}
        type="text"
        maxLength={300}
        autoComplete="off"
        placeholder="or type in English or Hinglish"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className={styles.send} aria-label="Send question">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 17L17 7" />
          <path d="M9 7h8v8" />
        </svg>
      </button>
    </form>
  );

  const picker = <CropPicker onPick={a.pickCrop} />;
  const anyCrop = (
    <div className={styles.chips}>
      <span className="mono">Any crop</span>
      {ANY_CROP.map(([id, label]) => (
        <button key={id} type="button" className={styles.chip} onClick={() => a.pickSymptom(id, 'general')}>
          {label}
        </button>
      ))}
    </div>
  );
  const notice = a.notice && (
    <p className={`${styles.notice} t-headline`} role="alert">
      {a.notice}
    </p>
  );

  let content;
  switch (a.view) {
    case 'listening':
    case 'confirm':
      content = (
        <>
          <Header mode={mode} />
          <ListeningView
            stage={a.view}
            transcript={a.transcript}
            onStop={a.stop}
            onCancel={a.cancel}
            onCorrect={a.confirm}
            onRetry={a.retry}
          />
        </>
      );
      break;
    case 'symptoms':
      content = (
        <>
          <Header mode={mode} left={back} />
          <SymptomPicker crop={a.crop} symptoms={symptomsFor(a.crop)} lang={lang} onPick={a.pickSymptom} />
          <Footer />
        </>
      );
      break;
    case 'answer':
      content = a.answer && (
        <>
          <Header mode={mode} left={back} />
          <AnswerCard
            answer={a.answer}
            lang={lang}
            loading={a.loading}
            speaking={a.speaking}
            noVoice={a.noVoice}
            onReplay={a.replay}
          />
          <Footer />
          <Button variant="link" onClick={a.home}>
            Ask Another Question
          </Button>
        </>
      );
      break;
    case 'fallback':
      content = (
        <>
          <Header mode={mode} left={back} />
          <Fallback kind={a.fallbackKind} onPickCrop={a.pickCrop} />
        </>
      );
      break;
    default:
      content =
        mode === 'online' ? (
          <>
            <Header mode={mode} />
            {notice}
            <div className={styles.hero}>
              <Mascot state="idle" size={168} label="Krishika, the crop helper" />
              <span className="mono">Offline voice crop doctor</span>
              <h2 className={styles.headline}>What is wrong with your crop?</h2>
              <p className={styles.sub}>Apni fasal ki samasya batayein.</p>
            </div>
            <div className={styles.ask}>
              {canSpeak && <MicButton kind="speak" onClick={a.startListening} />}
              {canSpeak && (
                <p className={`mono ${styles.caption}`}>Hindi, Hinglish or English · voice needs internet</p>
              )}
              {textBox}
              {langControl}
            </div>
            {picker}
            {anyCrop}
          </>
        ) : (
          <>
            <Header mode={mode} />
            <div className={styles.banner}>
              <Mascot state="offline" size={64} />
              <div>
                <p className="t-headline">No internet. Pick your crop.</p>
                <p className="t-subhead">Internet nahi hai, fasal chunein</p>
              </div>
            </div>
            {notice}
            {picker}
            {anyCrop}
            {textBox}
            {canSpeak && <DisabledMic />}
            {langControl}
          </>
        );
  }

  return (
    <div className={`${styles.screen} ${a.view === 'home' ? styles.wide : ''}`} ref={screen}>
      {/* Mounted once, so only mode changes are announced. */}
      <p className="visually-hidden" aria-live="polite">
        {mode === 'online' ? 'Online' : 'Offline. Typing and crop picking still work.'}
      </p>
      {content}
    </div>
  );
}
