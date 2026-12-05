import styles from './Icon.module.css';

// Crop and symptom icons, inlined so they take the text colour in light and dark.
const files = import.meta.glob('../../../assets/icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const ICONS = Object.fromEntries(
  Object.entries(files).map(([path, svg]) => [path.split('/').pop()!.replace('.svg', ''), svg]),
);

/** `name` is an icon file name, a crop key, or a path like "/icons/insect_base.svg". */
export function Icon({ name }: { name: string }) {
  const key = name.split('/').pop()!.replace('.svg', '');
  return <span className={styles.icon} aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[key] ?? '' }} />;
}
