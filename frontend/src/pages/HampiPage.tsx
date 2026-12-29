import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../stores/appStore';
import { stops } from '../scenes/hampi/tour';
import { chapters, chapterAt, endTime } from '../scenes/earth/journey';
import '../styles/hampi.css';
const Flight = lazy(() => import('../scenes/earth/EarthScene'));
const Landscape = lazy(() => import('../scenes/hampi/HampiScene'));

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
      style={{ transform: back ? 'rotate(180deg)' : '' }}
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

export function HampiPage({ journey = false }: { journey?: boolean }) {
  useEffect(() => {
    document.title = journey ? 'Yakshagana — Yugantar' : 'Hampi — Yugantar';
  }, [journey]);
  const locations = journey ? chapters : stops;
  const lastStop = locations.length - 1;
  const readout = useRef<HTMLSpanElement>(null);
  const webgl = useAppStore((s) => s.webglSupported);
  const reduced = useAppStore((s) => s.prefersReducedMotion);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const current = useRef(0);
  const fallback = failed || webgl === false;
  const showError = useCallback(() => setFailed(true), []);
  const onFrame = useCallback((next: number) => {
    if (stage.current && !stage.current.hasAttribute('data-ready'))
      stage.current.setAttribute('data-ready', '');
    if (next !== current.current) {
      current.current = next;
      setIndex(next);
    }
  }, []);
  const previous = useRef(-1);
  const [atStage, setAtStage] = useState(false);
  const onFlight = useCallback(
    (time: number, km: number) => {
      if (previous.current === time) return;
      const atEnd = time >= endTime - 0.1;
      const wasAtEnd = previous.current >= endTime - 0.1;
      if (atEnd !== wasAtEnd) setAtStage(atEnd);
      previous.current = time;
      onFrame(chapterAt(time));
      if (readout.current) {
        const text =
          time < 8
            ? Math.round(km).toLocaleString('en-US') + ' km above Earth'
            : 'Mangaluru, India';
        if (readout.current.textContent !== text) readout.current.textContent = text;
      }
      if (stage.current) {
        const fade = time < 8 ? (6.95 - time) / 0.75 : (time - 11.95) / 1.3;
        const opacity = Math.max(0, Math.min(1, fade));
        stage.current.style.setProperty('--caption', String(opacity));
      }
    },
    [onFrame],
  );
  const go = useCallback(
    (target: number) => {
      if (menu.current?.open) menu.current.close();
      const next = (target + locations.length) % locations.length;
      if (fallback) {
        setIndex(next);
        return;
      }
      window.scrollTo({
        top:
          (document.documentElement.scrollHeight - window.innerHeight) *
          (journey ? chapters[next]!.time / endTime : next / lastStop),
        behavior: reduced ? 'instant' : 'smooth',
      });
    },
    [fallback, reduced, locations, journey, lastStop],
  );
  useEffect(() => {
    const change = () => setFull(Boolean(document.fullscreenElement));
    const key = (e: KeyboardEvent) => {
      if (menu.current?.open) return;
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    document.addEventListener('fullscreenchange', change);
    window.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      window.removeEventListener('keydown', key);
    };
  }, [go, index]);
  const stop = locations[index]!;
  return (
    <main className="hampi" data-journey={journey} data-fallback={fallback}>
      <div
        className="hampi-stage"
        data-aerial={journey && index >= 2 && !fallback ? '' : undefined}
        ref={stage}
      >
        {webgl && !failed && (
          <Suspense fallback={null}>
            {journey ? (
              <Flight onFrame={onFlight} />
            ) : (
              <Landscape onFrame={onFrame} onError={showError} />
            )}
          </Suspense>
        )}
        <div className="hampi-shade" />
        <header className="hampi-top">
          <div className="hampi-brand">
            <img
              src="/images/college-logo.webp"
              alt="A J Institute of Engineering & Technology"
              width={494}
              height={118}
              className="hampi-brand-logo"
              decoding="async"
            />
          </div>
          <button className="hampi-chapters" onClick={() => menu.current?.showModal()}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path d="M1 4h16M1 9h16M1 14h16" />
            </svg>
            Locations
          </button>
          {document.fullscreenEnabled && (
            <button
              className="hampi-round"
              aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
              onClick={() =>
                void (
                  full ? document.exitFullscreen() : document.documentElement.requestFullscreen()
                ).catch(() => setFull(Boolean(document.fullscreenElement)))
              }
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.6"
              >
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
        <div className="hampi-caption" key={index} aria-live="polite">
          <p>
            <i />
            {stop.place}
          </p>
          <h1>{stop.name}</h1>
          {fallback && (
            <>
              <div>{stop.description}</div>
              <div role="status">
                The 3D view needs WebGL 2 and a connection.{' '}
                <button onClick={() => location.reload()}>Retry</button>
              </div>
            </>
          )}
        </div>
        <footer className="hampi-bottom">
          <span ref={readout}>{journey ? '7,800 km above Earth' : '15° 20′ N   76° 28′ E'}</span>
          {!fallback && (
            <div className="hampi-hint">
              <svg width="16" height="24" viewBox="0 0 16 24" stroke="currentColor" fill="none">
                <rect x="1" y="1" width="14" height="22" rx="7" />
                <path d="M8 6v4" strokeWidth="2" strokeLinecap="round" />
              </svg>
              {(journey ? atStage : index === lastStop) ? 'Scroll back up' : 'Scroll to explore'}
            </div>
          )}
          <nav aria-label="Tour controls">
            <div className="hampi-count">
              0{index + 1}
              <span>
                <i style={{ width: ((index + 1) * 100) / locations.length + '%' }} />
              </span>
              0{locations.length}
            </div>
            <button
              className="hampi-round"
              aria-label="Previous location"
              onClick={() => go(index - 1)}
            >
              <Arrow back />
            </button>
            <button
              className="hampi-round"
              aria-label="Next location"
              onClick={() => go(index + 1)}
            >
              <Arrow />
            </button>
          </nav>
        </footer>
        <dialog
          ref={menu}
          className="hampi-menu"
          aria-labelledby="locations"
          onClick={(e) => {
            if (e.target === menu.current) menu.current.close();
          }}
        >
          <section>
            <button
              className="hampi-round"
              aria-label="Close"
              onClick={() => menu.current?.close()}
            >
              ×
            </button>
            <h2 id="locations">Locations</h2>
            <p>
              {journey
                ? 'Follow the night lights of India to a Yakshagana performance on water.'
                : 'Two views of Virupaksha Temple on the Tungabhadra at night.'}
            </p>
            {locations.map((s, i) => (
              <button
                className="hampi-select"
                key={s.name}
                aria-current={index === i ? 'step' : undefined}
                onClick={() => go(i)}
              >
                <span>0{i + 1}</span>
                {s.name}
                <Arrow />
              </button>
            ))}
            <p>
              Scroll or use the arrow keys to travel.{' '}
              {journey
                ? 'Scroll up to fly back into orbit.'
                : 'Drag sideways to look around. Double-click to centre the view.'}
            </p>
            {journey && (
              <p className="journey-sources">
                Earth imagery by{' '}
                <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">
                  NASA
                </a>{' '}
                and adapted{' '}
                <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> maps (
                <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
              </p>
            )}
            {!journey && (
              <Link reloadDocument to="/">
                Fly from Earth <Arrow />
              </Link>
            )}
          </section>
        </dialog>
      </div>
    </main>
  );
}
