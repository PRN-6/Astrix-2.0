import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAppStore } from '../stores/appStore';
import { stops } from '../scenes/hampi/tour';
import { chapters, chapterAt, endTime } from '../scenes/earth/journey';
import '../styles/hampi.css';
const Flight = lazy(() => import('../scenes/earth/EarthScene'));
const Landscape = lazy(() => import('../scenes/hampi/HampiScene'));

const ALT_NUMBER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const RULER_TICKS = Array.from({ length: 41 }, (_, i) => i);
const AUTO_FLIGHT_MS = 9500;
const AUTO_START_THRESHOLD = 0.08;

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${ns}  ${Math.abs(lon).toFixed(2)}° ${ew}`;
}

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
  const altValue = useRef<HTMLSpanElement>(null);
  const altUnit = useRef<HTMLSpanElement>(null);
  const altCoords = useRef<HTMLSpanElement>(null);
  const altRuler = useRef<HTMLDivElement>(null);
  const webgl = useAppStore((s) => s.webglSupported);
  const reduced = useAppStore((s) => s.prefersReducedMotion);
  const [failed, setFailed] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [loading, setLoading] = useState({ progress: 0, label: 'Loading scene…' });
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const current = useRef(0);
  const fallback = failed || webgl === false;
  const showError = useCallback(() => setFailed(true), []);
  const onProgress = useCallback((progress: number, label: string) => {
    setLoading({ progress, label });
  }, []);
  const onFrame = useCallback((next: number) => {
    if (stage.current && !stage.current.hasAttribute('data-ready')) {
      stage.current.setAttribute('data-ready', '');
      setSceneReady(true);
    }
    if (next !== current.current) {
      current.current = next;
      setIndex(next);
    }
  }, []);
  const previous = useRef(-1);
  const cancelAutoFlight = useRef<() => void>(() => {});
  const [atStage, setAtStage] = useState(false);
  const onFlight = useCallback(
    (time: number, km: number, latDeg?: number, lonDeg?: number) => {
      if (previous.current === time) return;
      const atEnd = time >= endTime - 0.1;
      const wasAtEnd = previous.current >= endTime - 0.1;
      if (atEnd !== wasAtEnd) setAtStage(atEnd);
      previous.current = time;
      onFrame(chapterAt(time));
      if (readout.current) {
        const text =
          time < 8 ? (time < 3.65 ? 'From orbit' : 'Coastal Karnataka') : 'Mangaluru, India';
        if (readout.current.textContent !== text) readout.current.textContent = text;
      }
      if (altValue.current && altUnit.current) {
        const inMeters = km < 1;
        const formatted = ALT_NUMBER.format(Math.max(0, Math.round(inMeters ? km * 1000 : km)));
        const unit = inMeters ? 'M' : 'KM';
        if (altValue.current.textContent !== formatted) altValue.current.textContent = formatted;
        if (altUnit.current.textContent !== unit) altUnit.current.textContent = unit;
      }
      if (altCoords.current && latDeg !== undefined && lonDeg !== undefined) {
        const coords = formatCoords(latDeg, lonDeg);
        if (altCoords.current.textContent !== coords) altCoords.current.textContent = coords;
      }
      if (altRuler.current) {
        const progress = Math.max(0, Math.min(1, time / endTime));
        altRuler.current.style.setProperty('--alt-progress', String(progress));
        if (time > 0.05) {
          altRuler.current.setAttribute('data-visible', 'true');
        } else {
          altRuler.current.removeAttribute('data-visible');
        }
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
      cancelAutoFlight.current();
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
    if (!journey || fallback || !sceneReady || reduced) {
      cancelAutoFlight.current = () => {};
      return;
    }

    let rafId = 0;
    let active = false;
    let startY = 0;
    let endY = 0;
    let startTime = 0;
    let touchStartY: number | null = null;

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      active = false;
    };
    cancelAutoFlight.current = stop;

    const tick = (now: number) => {
      if (!active) return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / AUTO_FLIGHT_MS);
      const nextY = startY + (endY - startY) * easeInOutQuad(t);
      window.scrollTo({ top: nextY, behavior: 'instant' });
      if (t >= 1) {
        stop();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const startFlight = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0 || active) return;
      startY = window.scrollY;
      endY = maxScroll;
      startTime = performance.now();
      active = true;
      rafId = requestAnimationFrame(tick);
    };

    const isNearStart = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      return maxScroll > 0 && window.scrollY <= maxScroll * AUTO_START_THRESHOLD;
    };

    const onWheel = (event: WheelEvent) => {
      if (menu.current?.open) return;
      if (active) {
        if (event.deltaY < -4) {
          stop();
        } else {
          event.preventDefault();
        }
        return;
      }
      if (event.deltaY > 4 && isNearStart()) {
        event.preventDefault();
        startFlight();
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (menu.current?.open || touchStartY === null) return;
      const currentY = event.touches[0]?.clientY ?? touchStartY;
      const delta = touchStartY - currentY;
      if (active) {
        if (delta < -12) {
          stop();
        } else {
          event.preventDefault();
        }
        return;
      }
      if (delta > 12 && isNearStart()) {
        event.preventDefault();
        startFlight();
      }
    };

    const onTouchEnd = () => {
      touchStartY = null;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (menu.current?.open) return;
      if (active && (event.key === 'ArrowUp' || event.key === 'PageUp' || event.key === 'Home')) {
        stop();
        return;
      }
      if (
        !active &&
        isNearStart() &&
        (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ')
      ) {
        event.preventDefault();
        startFlight();
      }
    };

    const onResize = () => {
      if (!active) return;
      endY = document.documentElement.scrollHeight - window.innerHeight;
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      stop();
      cancelAutoFlight.current = () => {};
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [journey, fallback, sceneReady, reduced]);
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
      {!fallback && (
        <LoadingScreen progress={loading.progress} label={loading.label} done={sceneReady} />
      )}
      <div
        className="hampi-stage"
        data-aerial={journey && index >= 2 && !fallback ? '' : undefined}
        ref={stage}
      >
        {webgl && !failed && (
          <Suspense fallback={null}>
            {journey ? (
              <Flight onFrame={onFlight} onProgress={onProgress} />
            ) : (
              <Landscape onFrame={onFrame} onError={showError} onProgress={onProgress} />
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
        {!(journey && index === 1 && !fallback) && (
          <div className="hampi-caption" key={index} aria-live="polite">
            {!(journey && index === 0) && (
              <p>
                <i />
                {stop.place}
              </p>
            )}
            {journey && index === 0 ? (
              <h1 className="hampi-title-astrix">
                <span>AJ-ASTRIX</span> <span className="hampi-title-year">2027</span>
              </h1>
            ) : (
              <h1>{stop.name}</h1>
            )}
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
        )}
        {journey && !fallback && (
          <aside className="hampi-altimeter" aria-hidden="true" ref={altRuler}>
            <div className="hampi-alt-readout">
              <div className="hampi-alt-label">Altitude</div>
              <div className="hampi-alt-value">
                <span ref={altValue}>7,800</span>
                <small ref={altUnit}>KM</small>
              </div>
              <span className="hampi-alt-coords" ref={altCoords}>
                16.62° N 12.03° E
              </span>
            </div>
            <div className="hampi-alt-ruler">
              <div className="hampi-alt-ticks">
                {RULER_TICKS.map((tick) => (
                  <i key={tick} data-major={tick % 5 === 0 ? '' : undefined} />
                ))}
              </div>
              <div className="hampi-alt-marker" />
            </div>
          </aside>
        )}
        <footer className="hampi-bottom">
          <span ref={readout}>{journey ? 'From orbit' : '15° 20′ N   76° 28′ E'}</span>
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
