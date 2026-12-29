import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAppStore } from '../stores/appStore';
import { stops } from '../scenes/hampi/tour';
import { chapters, chapterAt, endTime, firstStage } from '../scenes/earth/journey';
import '../styles/hampi.css';
const Flight = lazy(() => import('../scenes/earth/EarthScene'));
const Landscape = lazy(() => import('../scenes/hampi/HampiScene'));

const MENU_ITEMS = [
  { label: 'Events', status: 'Coming soon' },
  { label: 'Team', status: 'Coming soon' },
  { label: 'About', status: 'Coming soon' },
  { label: 'FAQ', status: 'Coming soon' },
  { label: 'Register', status: 'Coming soon', accent: true },
] as const;

const QUICK_NAV_ITEMS = [
  { label: 'Events', meta: 'COMING SOON' },
  { label: 'About', meta: 'COMING SOON' },
  { label: 'FAQ', meta: 'COMING SOON' },
] as const;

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

function TatvaLotus() {
  return (
    <svg className="tatva-lotus" viewBox="0 0 160 112" fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id="tatvaGold"
          x1="80"
          y1="6"
          x2="80"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff2c6" />
          <stop offset="48%" stopColor="#f0b652" />
          <stop offset="100%" stopColor="#a85e16" />
        </linearGradient>
        <linearGradient
          id="tatvaHighlight"
          x1="80"
          y1="10"
          x2="80"
          y2="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff8df" />
          <stop offset="100%" stopColor="#c97e2a" />
        </linearGradient>
      </defs>
      {/* Outer left & right sweeping petals */}
      <path
        d="M78 104C58 95 27 83 18 58C35 55 56 64 70 86C61 68 46 57 28 60C38 78 59 90 78 100Z"
        fill="url(#tatvaGold)"
      />
      <path
        d="M82 104C102 95 133 83 142 58C125 55 104 64 90 86C99 68 114 57 132 60C122 78 101 90 82 100Z"
        fill="url(#tatvaGold)"
      />
      {/* Mid left & right flame petals */}
      <path
        d="M75 94C58 77 45 56 49 27C64 36 74 56 76 80C68 58 61 42 53 33C52 54 61 73 75 90Z"
        fill="url(#tatvaGold)"
      />
      <path
        d="M85 94C102 77 115 56 111 27C96 36 86 56 84 80C92 58 99 42 107 33C108 54 99 73 85 90Z"
        fill="url(#tatvaGold)"
      />
      {/* Outer strokes defining crisp bevelled rims */}
      <path
        d="M78 104C58 95 27 83 18 58C35 55 56 64 70 86"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M82 104C102 95 133 83 142 58C125 55 104 64 90 86"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M75 94C58 77 45 56 49 27C64 36 74 56 76 80"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M85 94C102 77 115 56 111 27C96 36 86 56 84 80"
        stroke="url(#tatvaHighlight)"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Central tall flame petal */}
      <path
        d="M80 7C62 29 56 58 80 94C104 58 98 29 80 7ZM80 28C89 44 90 61 80 80C70 61 71 44 80 28Z"
        fill="url(#tatvaGold)"
        fillRule="evenodd"
        stroke="url(#tatvaHighlight)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner core flame */}
      <path d="M80 41C74 53 74 65 80 77C86 65 86 53 80 41Z" fill="url(#tatvaHighlight)" />
      {/* Base diamond point */}
      <path d="M80 108L74 96L80 100L86 96L80 108Z" fill="url(#tatvaHighlight)" />
    </svg>
  );
}

function AstraEmblem() {
  return (
    <svg className="astra-emblem" viewBox="0 0 140 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id="astraGold"
          x1="70"
          y1="6"
          x2="70"
          y2="112"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff4cb" />
          <stop offset="46%" stopColor="#f0b652" />
          <stop offset="100%" stopColor="#a35814" />
        </linearGradient>
        <linearGradient
          id="astraShade"
          x1="30"
          y1="20"
          x2="116"
          y2="110"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e8a641" />
          <stop offset="55%" stopColor="#b5661b" />
          <stop offset="100%" stopColor="#6e3608" />
        </linearGradient>
        <linearGradient
          id="astraHighlight"
          x1="70"
          y1="6"
          x2="70"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff9e3" />
          <stop offset="100%" stopColor="#d98d30" />
        </linearGradient>
      </defs>
      {/* Left upper chevron blade — sunlit outer face & shaded inner bevel */}
      <path d="M70 6L22 86L31 80L70 17Z" fill="url(#astraGold)" />
      <path d="M70 17L31 80L40 75L70 28Z" fill="url(#astraShade)" />
      {/* Right main leg — sunlit outer ridge & shaded inner bevel */}
      <path d="M70 6L118 106L108 102L70 19Z" fill="url(#astraGold)" />
      <path d="M70 19L108 102L97 96L70 32Z" fill="url(#astraShade)" />
      {/* Lower-right returning blade */}
      <path d="M113 98L81 64L78 68L108 101Z" fill="url(#astraGold)" />
      <path d="M118 106L108 101L78 68L75 72Z" fill="url(#astraShade)" />
      {/* Lower-left sweeping bar crossing inward */}
      <path d="M16 111L68 56L68 63L28 104Z" fill="url(#astraGold)" />
      <path d="M16 111L28 104L68 63L68 72Z" fill="url(#astraShade)" />
      {/* Central vertical spear notch */}
      <path d="M69 39L71.5 55L69 59L66.5 55Z" fill="url(#astraHighlight)" />
      {/* Crisp bevel rim highlights */}
      <path
        d="M70 6L22 86M70 6L118 106M16 111L68 56"
        stroke="url(#astraHighlight)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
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
      if (readout.current) {
        const text =
          time < 8
            ? time < 3.65
              ? 'From orbit'
              : 'Coastal Karnataka'
            : chapterAt(time) === 3
              ? 'Tamil Nadu, India'
              : 'Mangaluru, India';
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
      endY = (maxScroll * firstStage) / endTime;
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
      endY = ((document.documentElement.scrollHeight - window.innerHeight) * firstStage) / endTime;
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
          <nav className="stage-quick-nav" aria-label="Quick links">
            {QUICK_NAV_ITEMS.map((item) => (
              <button key={item.label} type="button" className="stage-quick-row" onClick={openMenu}>
                <span className="stage-quick-label">{item.label}</span>
                <span className="stage-quick-meta">{item.meta}</span>
              </button>
            ))}
          </nav>
        )}
        {journey && index === 3 && !fallback && (
          <div className="astra-lockup" aria-label="ASTRA — Dream, Compete, Conquer">
            <AstraEmblem />
            <span className="astra-wordmark">ASTRA</span>
            <span className="astra-tagline">DREAM • COMPETE • CONQUER</span>
          </div>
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
              {MENU_ITEMS.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  className="site-menu-link"
                  data-accent={'accent' in item && item.accent ? 'true' : undefined}
                  aria-disabled="true"
                >
                  <span className="site-menu-index">0{i + 1}</span>
                  <span className="site-menu-label">{item.label}</span>
                  <span className="site-menu-status">{item.status}</span>
                </button>
              ))}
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
