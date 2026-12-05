import { Icon } from '../../../components/common/Icon/Icon';
import { IconTile, TileGrid } from '../../../components/common/IconTile/IconTile';
import type { Lang, Symptom } from '../../../types';
import { CROP_LABELS } from '../../../utils/constants';
import styles from './Advisor.module.css';

type Props = { crop: string; symptoms: Symptom[]; lang: Lang; onPick: (symptomId: string) => void };

/** Symptom tiles follow the answer language (datamodels.md: label_en / label_hinglish). */
export function SymptomPicker({ crop, symptoms, lang, onPick }: Props) {
  return (
    <>
      <div className={styles.cropTitle}>
        <Icon name={crop} />
        <h2 className="t-title1">{CROP_LABELS[crop]}</h2>
      </div>
      <section aria-labelledby="what-see" className={styles.section}>
        <h3 id="what-see" className="t-headline">
          What Do You See?
        </h3>
        <TileGrid>
          {symptoms.map((s) => (
            <IconTile
              key={s.id}
              icon={s.icon}
              label={lang === 'en' ? s.label_en : s.label_hinglish}
              onClick={() => onPick(s.id)}
            />
          ))}
        </TileGrid>
      </section>
    </>
  );
}
