import { Mascot } from '../../../components/common/Mascot/Mascot';
import { Button } from '../../../components/common/Button/Button';
import { MicButton } from './MicButton';
import styles from './Voice.module.css';

type Props = {
  stage: 'listening' | 'confirm';
  transcript: string;
  onStop: () => void;
  onCancel: () => void;
  onCorrect: () => void;
  onRetry: () => void;
};

/** Listening screen; after the final transcript the same box asks Correct / Try Again. */
export function ListeningView({ stage, transcript, onStop, onCancel, onCorrect, onRetry }: Props) {
  const listening = stage === 'listening';
  return (
    <>
      <div className={styles.hero}>
        <Mascot state={listening ? 'listening' : 'idle'} size={150} />
        <h2 className="t-title1">{listening ? 'Listening' : 'Is This Right?'}</h2>
        <p className="t-subhead muted">{listening ? 'Speak in Hindi, Hinglish or English' : 'Sahi hai?'}</p>
      </div>
      <div className={styles.transcript} aria-live="polite">
        <span className="t-footnote semibold muted">You Said</span>
        <p className="t-title3 regular">{transcript || '…'}</p>
        {!listening && (
          <div className={styles.confirmRow}>
            <TranscriptConfirm onCorrect={onCorrect} onRetry={onRetry} />
          </div>
        )}
      </div>
      {listening && (
        <>
          <MicButton kind="stop" onClick={onStop} />
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </>
      )}
    </>
  );
}

export function TranscriptConfirm({ onCorrect, onRetry }: { onCorrect: () => void; onRetry: () => void }) {
  return (
    <>
      <Button variant="primary" onClick={onCorrect}>
        Correct
      </Button>
      <Button variant="secondary" onClick={onRetry}>
        Try Again
      </Button>
    </>
  );
}
