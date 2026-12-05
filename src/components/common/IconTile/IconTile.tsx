import { Icon } from '../Icon/Icon';
import styles from './IconTile.module.css';

export function IconTile({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.tile} onClick={onClick}>
      <Icon name={icon} />
      <span className="t-headline">{label}</span>
    </button>
  );
}

export function TileGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
