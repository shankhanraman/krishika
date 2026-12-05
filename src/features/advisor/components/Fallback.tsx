import { Mascot } from '../../../components/common/Mascot/Mascot';
import { Footer } from '../../../components/layout/Footer/Footer';
import { HELPLINE_VISTAAR } from '../../../utils/constants';
import { CropPicker } from './CropPicker';
import styles from './Advisor.module.css';

export type FallbackKind = 'fallback' | 'ask_crop' | 'out_of_scope';

const COPY: Record<FallbackKind, { title: string; body: string }> = {
  fallback: { title: 'Not Sure', body: 'I could not match that to a crop problem. / Pakka nahi pata.' },
  ask_crop: { title: 'Which Crop?', body: 'Kaun si fasal? Pick your crop below.' },
  out_of_scope: { title: 'Not Sure', body: 'I can help with crop pests and diseases. For prices, call 155261.' },
};

export function Fallback({ kind, onPickCrop }: { kind: FallbackKind; onPickCrop: (crop: string) => void }) {
  return (
    <>
      <div className={styles.hero}>
        <Mascot state="unsure" size={96} />
        <h2 className="t-title1">{COPY[kind].title}</h2>
        <p className="t-body">{COPY[kind].body}</p>
      </div>
      <Footer primary />
      <p className="t-subhead center">
        Or call Bharat-VISTAAR on <a href={`tel:${HELPLINE_VISTAAR}`}>155261</a>
      </p>
      <CropPicker onPick={onPickCrop} />
    </>
  );
}
