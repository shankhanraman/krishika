import type { ReactNode } from 'react';
import type { Mode } from '../../../types';
import { HELPLINE_KCC } from '../../../utils/constants';
import { Mascot } from '../../common/Mascot/Mascot';
import { ModeBadge } from '../../common/ModeBadge/ModeBadge';
import styles from './Header.module.css';

/** Dark nav bar: the app name (the page's h1 is in index.html) or a Back link, the mode badge, and the helpline. */
export function Header({ mode, left }: { mode: Mode; left?: ReactNode }) {
  return (
    <header className={styles.bar}>
      {left ?? (
        <span className={styles.brand}>
          <Mascot state="idle" size={28} />
          Krishika
        </span>
      )}
      <ModeBadge mode={mode} />
      <a className={styles.call} href={`tel:${HELPLINE_KCC}`}>
        Helpline
      </a>
    </header>
  );
}
