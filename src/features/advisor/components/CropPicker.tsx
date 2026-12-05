import type { CSSProperties } from 'react';
import { Icon } from '../../../components/common/Icon/Icon';
import { CROP_LABELS, CROPS } from '../../../utils/constants';
import styles from './CropPicker.module.css';

// Local name, gradient, icon colour. Icon details are painted in the gradient's other end.
const LOOK: Record<string, [string, string, string, 'light' | 'dark']> = {
  paddy: ['Dhaan', '#1F6B3A', '#7BD389', 'light'],
  wheat: ['Gehun', '#F2B21B', '#FFE08A', 'dark'],
  maize: ['Makka', '#F07A22', '#FFC36B', 'dark'],
  lentil: ['Masoor', '#B83A1E', '#F59E7B', 'light'],
  litchi: ['Lychee', '#B5174F', '#FF8FB1', 'light'],
  makhana: ['Fox nut', '#3446C9', '#9DB7FF', 'light'],
};

export function CropPicker({ onPick }: { onPick: (crop: string) => void }) {
  return (
    <section aria-labelledby="pick-crop" className={styles.section}>
      <div className={styles.head}>
        <h2 id="pick-crop" className="mono">
          Pick your crop
        </h2>
        <span className="mono" aria-hidden="true">
          {String(CROPS.length).padStart(2, '0')}
        </span>
      </div>
      <div className={styles.grid}>
        {CROPS.map((c, i) => {
          const [local, from, to, icon] = LOOK[c];
          const art = {
            background: `linear-gradient(160deg, ${from}, ${to})`,
            color: icon === 'light' ? '#fff' : '#14201A',
            '--surface': icon === 'light' ? from : to,
          } as CSSProperties;
          return (
            <button key={c} type="button" className={styles.card} onClick={() => onPick(c)}>
              <span className={styles.art} style={art}>
                <span className={styles.num} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <Icon name={c} />
              </span>
              <span className={styles.label}>
                <span className={styles.name}>{CROP_LABELS[c]}</span>
                <span className={styles.local}>{local}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
