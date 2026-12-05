import { useId } from 'react';
import type { MascotState } from '../../../types';
import styles from './Mascot.module.css';

const INK = '#1B2A20';
const MARK = '#4E5D54';

/** Krishika, the rice-seedling mascot. Inline SVG, one face per state. */
/** Decorative (hidden from screen readers) unless `label` is given. */
export function Mascot({ state, size = 96, label }: { state: MascotState; size?: number; label?: string }) {
  const id = useId().replace(/:/g, '');
  const eyes = (
    <>
      <ellipse cx="78" cy="128" rx="8" ry="11" fill={INK} />
      <ellipse cx="122" cy="128" rx="8" ry="11" fill={INK} />
      <circle cx="81" cy="124" r="3" fill="#FFFFFF" />
      <circle cx="125" cy="124" r="3" fill="#FFFFFF" />
    </>
  );
  const face = {
    idle: (
      <>
        {eyes}
        <path d="M86 152 Q100 166 114 152" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    listening: (
      <>
        {eyes}
        <ellipse cx="100" cy="156" rx="6" ry="5" fill={INK} />
      </>
    ),
    thinking: (
      <>
        <path
          d="M70 130 Q78 122 86 130 M114 130 Q122 122 130 130"
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M90 156 H110" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    speaking: (
      <>
        {eyes}
        <ellipse className={styles.talk} cx="100" cy="157" rx="11" ry="9" fill="#7A2E1D" />
      </>
    ),
    unsure: (
      <>
        {eyes}
        <path
          d="M86 156 Q93 150 100 156 Q107 162 114 156"
          fill="none"
          stroke={INK}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </>
    ),
    offline: (
      <>
        {eyes}
        <path d="M88 154 Q100 162 112 154" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  }[state];

  const body = (
    <>
      <path d="M100 62 C70 58 52 34 58 14 C84 20 100 38 100 62 Z" fill={`url(#${id}l)`} />
      <path d="M100 62 C104 36 124 16 150 14 C152 38 132 58 100 62 Z" fill={`url(#${id}l)`} />
      <path
        d="M100 60 C88 44 74 30 62 18 M100 60 C114 44 130 30 146 18"
        fill="none"
        stroke="#1F6B36"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <ellipse cx="100" cy="128" rx="58" ry="72" fill={`url(#${id}b)`} />
      <ellipse cx="78" cy="92" rx="14" ry="24" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 78 92)" />
      <ellipse cx="62" cy="150" rx="10" ry="6" fill="#F08A5D" opacity="0.45" />
      <ellipse cx="138" cy="150" rx="10" ry="6" fill="#F08A5D" opacity="0.45" />
      {face}
    </>
  );

  return (
    <svg
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      viewBox="0 0 200 220"
      width={size}
      height={Math.round(size * 1.1)}
      className={`${styles.mascot} ${state === 'idle' ? styles.bob : ''}`}
    >
      <defs>
        <radialGradient id={`${id}b`} cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="0.45" stopColor="#F4C653" />
          <stop offset="1" stopColor="#D9972A" />
        </radialGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7BD389" />
          <stop offset="0.6" stopColor="#2E8B4A" />
          <stop offset="1" stopColor="#1F6B36" />
        </linearGradient>
        <radialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      {state === 'listening' && (
        <>
          <ellipse
            className={styles.ring}
            cx="100"
            cy="128"
            rx="72"
            ry="86"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="4"
            opacity="0.45"
          />
          <ellipse
            className={styles.ring2}
            cx="100"
            cy="128"
            rx="86"
            ry="100"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            opacity="0.22"
          />
        </>
      )}
      <ellipse cx="100" cy="204" rx="56" ry="10" fill={`url(#${id}s)`} />
      {state === 'unsure' ? <g transform="rotate(-8 100 128)">{body}</g> : body}
      {state === 'thinking' && (
        <>
          <circle className={styles.dot} cx="162" cy="70" r="5" fill={MARK} />
          <circle className={styles.dot} cx="176" cy="52" r="6" fill={MARK} />
          <circle className={styles.dot} cx="190" cy="32" r="7" fill={MARK} />
        </>
      )}
      {state === 'speaking' && (
        <path
          d="M170 112 Q180 128 170 144 M182 100 Q198 128 182 156"
          fill="none"
          stroke={MARK}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
      {state === 'unsure' && (
        <>
          <path
            d="M166 44 Q166 28 180 28 Q194 28 194 42 Q194 52 180 58 V68"
            fill="none"
            stroke={MARK}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="180" cy="84" r="4" fill={MARK} />
        </>
      )}
      {state === 'offline' && (
        <>
          <path
            d="M150 62 H186 A12 12 0 0 0 186 38 A16 16 0 0 0 156 34 A14 14 0 0 0 150 62 Z"
            fill="#FFFFFF"
            stroke="#8A4B00"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M148 24 L192 72" fill="none" stroke="#8A4B00" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
