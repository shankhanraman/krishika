import type { Mode } from '../../../types';
import styles from './ModeBadge.module.css';

export function ModeBadge({ mode }: { mode: Mode }) {
  return (
    <span className={`${styles.badge} t-footnote`}>
      <span aria-hidden="true" className={mode === 'online' ? styles.on : styles.off} />
      {mode === 'online' ? 'Online' : 'Offline'}
    </span>
  );
}
