import styles from './Voice.module.css';

const MicIcon = ({ size = 40, slash = false }: { size?: number; slash?: boolean }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0" />
    <path d="M12 18v3" />
    {slash && <path d="M4 3l16 18" />}
  </svg>
);

/** 96 px round primary button: "Speak" (mic) or "Stop" (square). */
export function MicButton({ kind, onClick }: { kind: 'speak' | 'stop'; onClick: () => void }) {
  return (
    <div className={styles.micWrap}>
      <button
        type="button"
        className={styles.mic}
        onClick={onClick}
        aria-label={kind === 'speak' ? 'Speak your question' : 'Stop listening'}
      >
        {kind === 'speak' ? <MicIcon /> : <span className={styles.stopSquare} />}
      </button>
      <span className="t-headline">{kind === 'speak' ? 'Speak' : 'Stop'}</span>
    </div>
  );
}

/** Offline: a smaller, disabled mic with the reason beside it. */
export function DisabledMic() {
  return (
    <div className={styles.disabledRow}>
      <button type="button" className={styles.micOff} disabled aria-label="Speak (needs internet)">
        <MicIcon size={24} slash />
      </button>
      <p className="t-subhead muted">Voice needs internet. Typing and crop picking still work.</p>
    </div>
  );
}
