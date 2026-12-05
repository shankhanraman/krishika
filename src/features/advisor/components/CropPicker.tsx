import { IconTile, TileGrid } from '../../../components/common/IconTile/IconTile';
import { CROP_LABELS, CROPS } from '../../../utils/constants';
import styles from './Advisor.module.css';

export function CropPicker({ onPick }: { onPick: (crop: string) => void }) {
  return (
    <section aria-labelledby="pick-crop" className={styles.section}>
      <h2 id="pick-crop" className="t-headline">
        Pick Your Crop
      </h2>
      <TileGrid>
        {CROPS.map((c) => (
          <IconTile key={c} icon={c} label={CROP_LABELS[c]} onClick={() => onPick(c)} />
        ))}
      </TileGrid>
    </section>
  );
}
