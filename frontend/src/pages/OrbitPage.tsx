import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAppStore } from '../stores/appStore';
import { endTime as duration } from '../scenes/earth/journey';
import '../styles/orbit.css';

const EarthScene = lazy(() => import('../scenes/earth/EarthScene'));
const kilometers = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

function Controls() {
  const info = useRef<HTMLDialogElement>(null);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const change = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);
  return (
    <>
      <header className="orbit-header">
        <div className="orbit-mark">
          <svg viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="currentColor">
            <circle cx="22" cy="22" r="14.6" strokeWidth="1.7" />
            <ellipse
              cx="22"
              cy="22"
              rx="22"
              ry="5.6"
              transform="rotate(-34 22 22)"
              strokeWidth="1.45"
            />
            <circle cx="36.5" cy="9" r="2.6" fill="white" stroke="black" />
          </svg>
          Orbital
        </div>
        <button aria-label="About this experience" onClick={() => info.current?.showModal()}>
          <svg viewBox="0 0 24 24">
            <path d="M12 11v6" />
            <circle cx="12" cy="7" r=".6" fill="currentColor" />
          </svg>
        </button>
        {document.fullscreenEnabled && (
          <button
            aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
            onClick={() =>
              void (
                full ? document.exitFullscreen() : document.documentElement.requestFullscreen()
              ).catch(() => setFull(Boolean(document.fullscreenElement)))
            }
          >
            <svg viewBox="0 0 24 24">
              <path
                d={
                  full
                    ? 'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4'
                    : 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5'
                }
              />
            </svg>
          </button>
        )}
      </header>
      <dialog
        className="orbit-about"
        ref={info}
        aria-labelledby="about-title"
        onClick={(e) => {
          if (e.target === info.current) info.current?.close();
        }}
      >
        <article>
          <button aria-label="Close" onClick={() => info.current?.close()}>
            <svg viewBox="0 0 24 24">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
          <h2 id="about-title">Earth</h2>
          <p>
            Scroll, swipe or use the arrow keys to fly over India and through the clouds to a
            Yakshagana performance on water. Keep scrolling through the fire to see Bharatanatyam in
            Tamil Nadu, or reverse direction to retrace the flight.
          </p>
          <p>
            Night lights and regional imagery from{' '}
            <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">
              NASA Earth Observatory
            </a>
            . Surface and cloud maps adapted from{' '}
            <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> under{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
          </p>
        </article>
      </dialog>
    </>
  );
}

export function OrbitPage() {
  useEffect(() => {
    const original = document.title;
    document.title = 'Earth — Orbital';

    return () => {
      document.title = original;
    };
  }, []);
  const supported = useAppStore((s) => s.webglSupported);
  const [sceneReady, setSceneReady] = useState(false);
  const [loading, setLoading] = useState({ progress: 0, label: 'Loading scene…' });
  const stage = useRef<HTMLDivElement>(null);
  const alt = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const previousTime = useRef(-1);
  const seek = useRef<HTMLInputElement>(null);
  const onProgress = useCallback((progress: number, label: string) => {
    setLoading({ progress, label });
  }, []);
  const onFrame = useCallback((time: number, height: number) => {
    if (!stage.current || !clock.current || !alt.current || !seek.current) return;
    const root = stage.current;
    if (!root.hasAttribute('data-ready')) {
      root.setAttribute('data-ready', '');
      setSceneReady(true);
    }
    if (previousTime.current === time) return;
    previousTime.current = time;
    seek.current.value = String(time);
    root.style.setProperty('--progress', (time / duration) * 100 + '%');
    root.style.setProperty('--title', String(Math.max(0, 1 - time * 0.62)));
    root.style.setProperty('--cue', String(Math.max(0, 1 - time * 1.5)));
    alt.current.textContent = kilometers.format(height < 1 ? height * 1000 : height);
    if (alt.current.nextElementSibling)
      alt.current.nextElementSibling.textContent = height < 1 ? 'm' : 'km';
    clock.current.textContent = '00:' + String(Math.floor(time)).padStart(2, '0');
  }, []);
  return (
    <main className="orbital" data-failed={supported === false}>
      {supported !== false && (
        <LoadingScreen progress={loading.progress} label={loading.label} done={sceneReady} />
      )}
      <div className="orbit-stage" ref={stage}>
        {supported && (
          <Suspense fallback={null}>
            <EarthScene onFrame={onFrame} onProgress={onProgress} />
          </Suspense>
        )}
        <Controls />
        <h1>Earth</h1>
        {supported === false ? (
          <div className="orbit-fallback" role="status">
            The 3D view couldn’t start. Check WebGL 2 and your connection, then{' '}
            <button onClick={() => location.reload()}>try again</button>.
          </div>
        ) : (
          <footer className="orbit-hud">
            <div className="orbit-alt">
              <div>Altitude</div>
              <span ref={alt}>7,800</span> <small>km</small>
            </div>
            <div className="orbit-cue">
              <svg width="19" height="29" viewBox="0 0 19 29" fill="none" stroke="currentColor">
                <rect x="1" y="1" width="17" height="27" rx="8.5" />
                <path strokeWidth="2" strokeLinecap="round" d="M9.5 7v4" />
              </svg>
              Scroll to explore
            </div>
            <div className="orbit-timeline">
              <div>
                <span ref={clock}>00:00</span> <span>/</span> 00:{duration}
              </div>
              <input
                ref={seek}
                type="range"
                aria-label="Flight time in seconds"
                min="0"
                max={duration}
                step="any"
                defaultValue={0}
                onInput={(event) =>
                  window.scrollTo(
                    0,
                    (Number(event.currentTarget.value) / duration) *
                      (document.documentElement.scrollHeight - window.innerHeight),
                  )
                }
              />
            </div>
          </footer>
        )}
      </div>
    </main>
  );
}
