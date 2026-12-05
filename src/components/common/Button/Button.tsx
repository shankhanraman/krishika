import type { ReactNode } from 'react';
import styles from './Button.module.css';

type Props = {
  variant?: 'primary' | 'secondary' | 'link' | 'back';
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
  children: ReactNode;
  ariaLabel?: string;
  external?: boolean;
};

/** Wide primary/secondary buttons, text links and the Back link. Renders <a> when given href. */
export function Button({ variant = 'secondary', href, onClick, icon, children, ariaLabel, external }: Props) {
  const className = `${styles.btn} ${styles[variant]}`;
  const body = (
    <>
      {icon}
      {children}
    </>
  );
  if (href) {
    return (
      <a
        className={className}
        href={href}
        aria-label={ariaLabel}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {body}
      </a>
    );
  }
  return (
    <button type="button" className={className} onClick={onClick} aria-label={ariaLabel}>
      {body}
    </button>
  );
}

export const PhoneIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z" />
  </svg>
);

export const SpeakerIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 9v6h4l5 4V5L8 9z" />
    <path d="M16 9a4 4 0 0 1 0 6" />
    <path d="M19 6a8 8 0 0 1 0 12" />
  </svg>
);

export const ChevronLeft = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
