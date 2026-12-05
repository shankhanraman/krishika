import type { ReactNode } from 'react';
import type { Mode } from '../../../types';
import { ModeBadge } from '../../common/ModeBadge/ModeBadge';
import styles from './Header.module.css';

/** Top row: the app name (styled text; the page's h1 is in index.html) or a Back link, then the mode badge. */
export function Header({ mode, left }: { mode: Mode; left?: ReactNode }) {
  return (
    <header className={styles.row}>
      {left ?? <span className="t-large">Krishika</span>}
      <ModeBadge mode={mode} />
    </header>
  );
}
