import { Mascot } from '../../../components/common/Mascot/Mascot';
import { Button, SpeakerIcon } from '../../../components/common/Button/Button';
import type { Answer, Lang } from '../../../types';
import { CROP_LABELS, HELPLINE_LINE } from '../../../utils/constants';
import styles from './Advisor.module.css';

const sentences = (s: string) =>
  s
    .split(/(?<=[.!?])\s+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => x[0].toUpperCase() + x.slice(1));

/** Split "Problem: … Do now: … Do not: …" (or the Hinglish labels) into its parts. */
function parts(text: string) {
  const body = text.replace(HELPLINE_LINE, '');
  const m = body.match(/(?:Do now|Abhi karein):\s*([\s\S]*?)\s*(?:Do not|Na karein):\s*([\s\S]*)$/i);
  return m ? { doNow: sentences(m[1]), doNot: sentences(m[2]) } : null;
}

type Props = {
  answer: Answer;
  lang: Lang;
  loading: boolean;
  speaking: boolean;
  noVoice: boolean;
  onReplay: () => void;
};

export function AnswerCard({ answer, lang, loading, speaking, noVoice, onReplay }: Props) {
  const card = answer.cards[0];
  // Offline English shows the card's own do/dont points; Hinglish and online answers are split from the text.
  const p =
    !answer.usedLLM && lang === 'en'
      ? { doNow: sentences(card.do_en), doNot: sentences(card.dont_en) }
      : parts(answer.text);
  const crop = CROP_LABELS[card.crop] ?? card.crop;

  return (
    <>
      <div className={styles.problemRow}>
        <Mascot state={loading ? 'thinking' : speaking ? 'speaking' : 'idle'} size={64} />
        <div>
          <span className="t-footnote semibold muted">Possible Problem</span>
          <h2 className="t-title1">{card.problem_en}</h2>
          <span className="t-subhead muted">
            {crop} · {card.problem_hinglish}
          </span>
        </div>
      </div>
      <Button variant="primary" onClick={onReplay} icon={<SpeakerIcon />}>
        Replay Answer
      </Button>
      <div aria-live="polite" aria-busy={loading} className={styles.stack}>
        {p ? (
          <>
            <section className={styles.card}>
              <h3 className="t-headline">Do Now</h3>
              <ul>
                {p.doNow.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
            <section className={styles.card}>
              <h3 className="t-headline">Do Not</h3>
              <ul>
                {p.doNot.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <section className={styles.card}>
            <h3 className="t-headline">Answer</h3>
            <p>{answer.text}</p>
          </section>
        )}
        {card.dose_text && (
          <section className={styles.card}>
            <h3 className="t-headline">Dose From Source</h3>
            <p>{card.dose_text}</p>
          </section>
        )}
      </div>
      <p className={`${styles.notice} t-footnote`}>
        {!card.reviewed && <>Not yet checked by an expert. Verify with your KVK. </>}
        Source:{' '}
        <a href={card.source_url} target="_blank" rel="noopener noreferrer">
          {card.source_name}
        </a>
        {noVoice && (
          <>
            <br />
            No voice on this phone. Read the answer above.
          </>
        )}
      </p>
    </>
  );
}
