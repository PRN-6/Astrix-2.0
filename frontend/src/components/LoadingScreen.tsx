import { useEffect, useState } from 'react';
import { useAppStore } from '../stores/appStore';
import { LoadingEarth } from './LoadingEarth';
import '../styles/loading.css';

interface LoadingScreenProps {
  /** Real progress fraction from 0 to 1 */
  progress: number;
  /** Short honest status text describing the current loading step */
  label: string;
  /** True once the first usable frame has rendered */
  done: boolean;
}

const SLOW_HINT_DELAY_MS = 12000;
const DISMISS_MS = 480;

export function LoadingScreen({ progress, label, done }: LoadingScreenProps) {
  const reduced = useAppStore((s) => s.prefersReducedMotion);
  const [dismissed, setDismissed] = useState(done);
  const [showSlowHint, setShowSlowHint] = useState(false);

  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const level = done ? 1 : Math.min(0.99, clamped);
  const percent = Math.round(level * 100);

  useEffect(() => {
    if (done) {
      if (reduced) return;
      const timer = window.setTimeout(() => setDismissed(true), DISMISS_MS);
      return () => window.clearTimeout(timer);
    }

    const slowTimer = window.setTimeout(() => setShowSlowHint(true), SLOW_HINT_DELAY_MS);
    return () => window.clearTimeout(slowTimer);
  }, [done, reduced]);

  if (done && (reduced || dismissed)) {
    return null;
  }

  return (
    <div
      className="loading-screen"
      data-done={done ? 'true' : 'false'}
      aria-hidden={done}
      role="status"
      aria-live="polite"
    >
      <div className="loading-screen-inner">
        <LoadingEarth reduced={reduced} />
        <div
          className="loading-screen-track"
          role="progressbar"
          aria-label="Loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={done ? 'Ready' : `${label} ${percent}%`}
        >
          <div className="loading-screen-fill" style={{ transform: `scaleX(${level})` }} />
        </div>
      </div>
      {showSlowHint && !done && (
        <span className="loading-screen-sr">
          Still loading — this can take a moment on slower connections.
        </span>
      )}
    </div>
  );
}
