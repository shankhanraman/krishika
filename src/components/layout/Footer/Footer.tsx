import { HELPLINE_KCC } from '../../../utils/constants';
import { Button, PhoneIcon } from '../../common/Button/Button';
import styles from './Footer.module.css';

/** "Call Kisan Helpline", pinned to the bottom of the column. */
export function Footer({ primary = false }: { primary?: boolean }) {
  return (
    <div className={primary ? undefined : styles.pinned}>
      <Button variant={primary ? 'primary' : 'secondary'} href={`tel:${HELPLINE_KCC}`} icon={<PhoneIcon />}>
        Call Kisan Helpline
      </Button>
    </div>
  );
}
