import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { ArrowIcon, Mandala } from './Ornaments';

const AUTO_ROTATE_MS = 3200;

export interface DeckEventCard {
  id: string;
  title: string;
  category: string;
  image: string;
  imagePosition: string;
  accent: string;
  glow: string;
  deep: string;
}

interface EventDeckProps {
  divisionLabel: string;
  watermark: string;
  cards: readonly DeckEventCard[];
}

function circularOffset(index: number, active: number, length: number): number {
  let diff = index - active;
  const half = length / 2;
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

function CardFrame() {
  return (
    <svg className="deck-card-frame" viewBox="0 0 300 445" fill="none" aria-hidden="true">
      {/* Outer hairline border */}
      <rect x="3" y="3" width="294" height="439" stroke="currentColor" strokeWidth="1.4" />
      {/* Inner chiseled border */}
      <rect
        x="11"
        y="11"
        width="278"
        height="423"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      {/* Four corner medallions */}
      <circle cx="11" cy="11" r="14" fill="#0b0806" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="289" cy="11" r="14" fill="#0b0806" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="289" cy="11" r="7" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="11" cy="434" r="14" fill="#0b0806" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11" cy="434" r="7" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="289" cy="434" r="14" fill="#0b0806" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="289" cy="434" r="7" stroke="currentColor" strokeWidth="0.8" />
      {/* Edge diamond jewels */}
      <path d="M150 2L157 11L150 20L143 11Z" fill="currentColor" />
      <path d="M150 425L157 434L150 443L143 434Z" fill="currentColor" />
      <path d="M2 222.5L10 214L18 222.5L10 231Z" fill="currentColor" />
      <path d="M282 222.5L290 214L298 222.5L290 231Z" fill="currentColor" />
    </svg>
  );
}

export function EventDeck({ divisionLabel, watermark, cards }: EventDeckProps) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const reduced = useAppStore((s) => s.prefersReducedMotion);
  const pointerStartX = useRef<number | null>(null);
  const count = cards.length;

  const step = useCallback(
    (delta: number) => {
      if (count === 0) return;
      setActive((prev) => (prev + delta + count) % count);
    },
    [count],
  );

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Rotate left-to-right (step -1 moves the left card into the center slot).
  // Re-runs when `active` changes so manual clicks/swipes reset the timer.
  useEffect(() => {
    if (reduced || hovered || focused || tabHidden || count <= 1) return;
    const id = window.setInterval(() => {
      step(-1);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(id);
  }, [active, count, focused, hovered, reduced, step, tabHidden]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step]);

  const currentCard = cards[active];
  if (!currentCard) return null;

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = event.clientX;
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(dx) > 48) {
      step(dx < 0 ? 1 : -1);
    }
  };

  return (
    <section
      className="event-deck-section"
      aria-label={`${divisionLabel} cards`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        pointerStartX.current = null;
      }}
    >
      <div className="event-deck-watermark" aria-hidden="true">
        {watermark}
      </div>

      <div className="event-deck-stage">
        {cards.map((card, index) => {
          const offset = circularOffset(index, active, count);
          const abs = Math.abs(offset);
          const maxVisible = count % 2 === 0 ? 2 : 3;
          const isVisible = abs <= maxVisible;
          const isActive = offset === 0;
          return (
            <button
              key={card.id}
              type="button"
              className="deck-card"
              data-offset={isVisible ? offset : offset < 0 ? -4 : 4}
              data-active={isActive ? 'true' : undefined}
              aria-current={isActive ? 'true' : undefined}
              aria-label={`${card.title} — ${card.category} (coming soon)`}
              tabIndex={isVisible ? 0 : -1}
              style={
                {
                  '--card-accent': card.accent,
                  '--card-glow': card.glow,
                  '--card-deep': card.deep,
                } as React.CSSProperties
              }
              onClick={() => {
                if (!isActive) setActive(index);
              }}
            >
              <span className="deck-card-art">
                <img
                  src={card.image}
                  alt=""
                  decoding="async"
                  style={{ objectPosition: card.imagePosition }}
                />
                <span className="deck-card-tint" aria-hidden="true" />
                <span className="deck-card-mandala" aria-hidden="true">
                  <Mandala />
                </span>
                <span className="deck-card-vignette" aria-hidden="true" />
              </span>

              <span className="deck-card-badge">Coming Soon</span>

              <span className="deck-card-caption">
                <span className="deck-card-title">{card.title}</span>
                <span className="deck-card-sub">
                  <i aria-hidden="true" />
                  {card.category}
                  <i aria-hidden="true" />
                </span>
              </span>

              <CardFrame />
            </button>
          );
        })}
      </div>

      <div className="event-deck-controls">
        <button
          type="button"
          className="deck-nav-btn"
          aria-label="Previous event card"
          onClick={() => step(-1)}
        >
          <ArrowIcon back />
        </button>

        <div className="deck-counter" aria-live="polite">
          <strong>{String(active + 1).padStart(2, '0')}</strong>
          <span>/ {String(count).padStart(2, '0')}</span>
        </div>

        <button
          type="button"
          className="deck-nav-btn"
          aria-label="Next event card"
          onClick={() => step(1)}
        >
          <ArrowIcon />
        </button>
      </div>
    </section>
  );
}
