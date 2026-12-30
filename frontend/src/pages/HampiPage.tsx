import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAppStore } from '../stores/appStore';
import { stops } from '../scenes/hampi/tour';
import { chapters, chapterAt, endTime, firstStage } from '../scenes/earth/journey';
import { festivalPages } from './festival/routes';
import { TatvaLotus, AstraEmblem } from '../components/DivisionMarks';
import '../styles/hampi.css';
const Flight = lazy(() => import('../scenes/earth/EarthScene'));
const Landscape = lazy(() => import('../scenes/hampi/HampiScene'));

const ALT_NUMBER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const RULER_TICKS = Array.from({ length: 41 }, (_, i) => i);
const AUTO_FLIGHT_MS = 9500;
const AUTO_STAGE_MS = 4200;
const AUTO_START_THRESHOLD = 0.08;
const STAGE_TRIGGER_WINDOW = 0.06;
const AUTO_LAND_COOLDOWN_MS = 550;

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
    document.title = journey ? 'Yakshagana & Bharatanatyam — Yugantar' : 'Hampi — Yugantar';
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
  const stage = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const menuCloseTimer = useRef<number | null>(null);
  const current = useRef(0);
  const openMenu = useCallback(() => {
    if (menuCloseTimer.current !== null) {
      window.clearTimeout(menuCloseTimer.current);
      menuCloseTimer.current = null;
    }
    menu.current?.removeAttribute('data-closing');
    if (menu.current && !menu.current.open) menu.current.showModal();
  }, []);
  const closeMenu = useCallback(() => {
    const dialog = menu.current;
    if (!dialog?.open) return;
    if (reduced) {
      dialog.removeAttribute('data-closing');
      dialog.close();
      return;
    }
    if (menuCloseTimer.current !== null) return;
    dialog.setAttribute('data-closing', 'true');
    menuCloseTimer.current = window.setTimeout(() => {
      menuCloseTimer.current = null;
      dialog.removeAttribute('data-closing');
      dialog.close();
    }, 420);
  }, [reduced]);
  useEffect(() => {
    return () => {
      if (menuCloseTimer.current !== null) window.clearTimeout(menuCloseTimer.current);
    };
  }, []);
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
      if (readout.current && readout.current.textContent !== 'AJ-ASTRIX 2.0') {
        readout.current.textContent = 'AJ-ASTRIX 2.0';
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
        const readoutOpacity = Math.min(1, Math.max(0, (16.4 - time) * 2, (time - 20.45) / 0.55));
        altRuler.current.style.setProperty('--alt-opacity', String(readoutOpacity));
        if (time > 0.05 && km > 0.0015 && !atEnd) {
          altRuler.current.setAttribute('data-visible', 'true');
        } else {
          altRuler.current.removeAttribute('data-visible');
        }
      }
      if (stage.current) {
        const fade =
          time < 8
            ? (6.95 - time) / 0.75
            : time > firstStage
              ? Math.max(1 - (time - firstStage) / 0.92, (time - 19.8) / 1.05)
              : (time - 11.95) / 1.3;
        const opacity = Math.max(0, Math.min(1, fade));
        stage.current.style.setProperty('--caption', String(opacity));
        stage.current.toggleAttribute('data-caption-hidden', opacity === 0);
      }
    },
    [onFrame],
  );
  const go = useCallback(
    (target: number) => {
      cancelAutoFlight.current();
      closeMenu();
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
    [fallback, reduced, locations, journey, lastStop, closeMenu],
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
    let targetRatio = firstStage / endTime;
    let activeDuration = AUTO_FLIGHT_MS;
    let startTime = 0;
    let landedAt = 0;
    let touchStartY: number | null = null;
    const stageRatio = firstStage / endTime;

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
      const t = Math.min(1, elapsed / activeDuration);
      const nextY = startY + (endY - startY) * easeInOutQuad(t);
      window.scrollTo({ top: nextY, behavior: 'instant' });
      if (t >= 1) {
        landedAt = performance.now();
        stop();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const startFlight = (ratio: number, durationMs: number) => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0 || active) return;
      startY = window.scrollY;
      targetRatio = ratio;
      endY = maxScroll * ratio;
      activeDuration = durationMs;
      startTime = performance.now();
      active = true;
      rafId = requestAnimationFrame(tick);
    };

    const nextTarget = (): { ratio: number; durationMs: number } | null => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return null;
      if (performance.now() - landedAt < AUTO_LAND_COOLDOWN_MS) return null;
      const ratio = window.scrollY / maxScroll;
      if (ratio <= AUTO_START_THRESHOLD) {
        return { ratio: stageRatio, durationMs: AUTO_FLIGHT_MS };
      }
      if (Math.abs(ratio - stageRatio) <= STAGE_TRIGGER_WINDOW) {
        return { ratio: 1, durationMs: AUTO_STAGE_MS };
      }
      return null;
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
      if (event.deltaY > 4) {
        const next = nextTarget();
        if (next) {
          event.preventDefault();
          startFlight(next.ratio, next.durationMs);
        }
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
      if (delta > 12) {
        const next = nextTarget();
        if (next) {
          event.preventDefault();
          startFlight(next.ratio, next.durationMs);
        }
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
      if (!active && (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ')) {
        const next = nextTarget();
        if (next) {
          event.preventDefault();
          startFlight(next.ratio, next.durationMs);
        }
      }
    };

    const onResize = () => {
      if (!active) return;
      endY = (document.documentElement.scrollHeight - window.innerHeight) * targetRatio;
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
    const key = (e: KeyboardEvent) => {
      if (menu.current?.open) return;
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', key);
    return () => {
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
        data-bharatanatyam={journey && index === 3 && !fallback ? '' : undefined}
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
          <button className="hampi-round hampi-burger" aria-label="Open menu" onClick={openMenu}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </header>
        {!(journey && (index === 1 || index === 3) && !fallback) && (
          <div className="hampi-caption" key={index} aria-live="polite">
            {!(journey && (index === 0 || index === 2)) && (
              <p>
                <i />
                {stop.place}
              </p>
            )}
            {journey && index === 0 ? (
              <h1 className="hampi-title-astrix">
                <span>AJ-ASTRIX</span> <span className="hampi-title-year">2027</span>
              </h1>
            ) : journey && index === 2 ? (
              <div className="tatva-lockup">
                <TatvaLotus />
                <h1 className="tatva-wordmark">TATVA</h1>
                <span className="tatva-tagline">EXPLORE • EXPRESS • EVOLVE</span>
              </div>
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
        {journey && (index === 2 || index === 3) && !fallback && (
          <div className="stage-cta-stack">
            <Link
              to={index === 2 ? '/events?division=tatva' : '/events?division=astra'}
              className="stage-cta-btn"
            >
              <span className="stage-cta-label">
                {index === 2 ? 'Technical Events' : 'Management Events'}
              </span>
              <span className="stage-cta-arrow">
                <Arrow />
              </span>
            </Link>
            <Link to="/events?division=cultural" className="stage-cta-btn">
              <span className="stage-cta-label">Cultural Events</span>
              <span className="stage-cta-arrow">
                <Arrow />
              </span>
            </Link>
          </div>
        )}
        {journey && index === 3 && !fallback && (
          <div className="astra-lockup" aria-label="ASTRA — Dream, Compete, Conquer">
            <AstraEmblem />
            <span className="astra-wordmark">ASTRA</span>
            <span className="astra-tagline">DREAM • COMPETE • CONQUER</span>
          </div>
        )}
        <footer className="hampi-bottom">
          <span ref={readout}>{journey ? 'AJ-ASTRIX 2.0' : '15° 20′ N   76° 28′ E'}</span>
          {!fallback && (
            <div className="hampi-hint">
              <svg width="16" height="24" viewBox="0 0 16 24" stroke="currentColor" fill="none">
                <rect x="1" y="1" width="14" height="22" rx="7" />
                <path d="M8 6v4" strokeWidth="2" strokeLinecap="round" />
              </svg>
              {(journey ? atStage : index === lastStop) ? 'Scroll back up' : 'Scroll to explore'}
            </div>
          )}
          {!journey && (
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
          )}
        </footer>
        <dialog
          ref={menu}
          className="site-menu"
          aria-label="Site navigation"
          onCancel={(e) => {
            e.preventDefault();
            closeMenu();
          }}
        >
          <div className="site-menu-inner">
            <div className="site-menu-top">
              <img
                src="/images/college-logo.webp"
                alt="A J Institute of Engineering & Technology"
                width={494}
                height={118}
                className="hampi-brand-logo"
                decoding="async"
              />
              <button
                className="hampi-round hampi-burger"
                aria-label="Close menu"
                onClick={closeMenu}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
            </div>

            <nav className="site-menu-links" aria-label="Main menu">
              {festivalPages.map((item, i) => (
                <Link key={item.path} to={item.path} className="site-menu-link">
                  <span className="site-menu-index">0{i + 1}</span>
                  <span className="site-menu-label">{item.label}</span>
                  <span className="site-menu-status">
                    <Arrow />
                  </span>
                </Link>
              ))}
              <button type="button" className="site-menu-link" data-accent="true" disabled>
                <span className="site-menu-index">05</span>
                <span className="site-menu-label">Register</span>
                <span className="site-menu-status">Coming soon</span>
              </button>
            </nav>

            <div className="site-menu-footer">
              <div className="site-menu-chapters">
                {journey ? (
                  <span style={{ color: 'var(--gold)' }}>2.0</span>
                ) : (
                  <Link reloadDocument to="/">
                    Fly from Earth <Arrow />
                  </Link>
                )}
              </div>
              <p className="site-menu-credit">AJ ASTRIX 2.0 · YUGANTAR 2027</p>
            </div>
          </div>
        </dialog>
      </div>
    </main>
  );
}
