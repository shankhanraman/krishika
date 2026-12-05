import { useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer/Footer';
import { setKB } from './features/advisor';
import { loadKB } from './features/knowledgeBase';
import { Home } from './pages/Home/Home';
import styles from './App.module.css';

export function App() {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    loadKB()
      .then((kb) => {
        setKB(kb);
        setState('ready');
      })
      .catch(() => setState('error'));
  }, []);

  if (state === 'ready') return <Home />;
  if (state === 'loading') return null;
  return (
    <div className={styles.error}>
      <p className="t-title3" role="alert">
        Could not load. Check your connection once and reopen.
      </p>
      <Footer primary />
    </div>
  );
}
