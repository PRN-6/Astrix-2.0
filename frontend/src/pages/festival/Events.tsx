import { Link, useSearchParams } from 'react-router-dom';
import { BRAND } from '@astrix/shared';
import { ArrowIcon } from './Ornaments';
import { EventDeck, type DeckEventCard } from './EventDeck';

type DivisionSlug = 'astra' | 'tatva' | 'cultural';

const PALETTES = {
  gold: { accent: '#f3be68', glow: '#f59e2466', deep: '#452806' },
  amber: { accent: '#dfb057', glow: '#cc892055', deep: '#3b2809' },
  indigo: { accent: '#9888f2', glow: '#664fe655', deep: '#1e164a' },
  silver: { accent: '#c0c8d4', glow: '#8fa0b844', deep: '#1c2026' },
  emerald: { accent: '#58c987', glow: '#28a85e55', deep: '#0c301d' },
  sapphire: { accent: '#62b3f7', glow: '#2887e855', deep: '#0e2845' },
  amethyst: { accent: '#b774f0', glow: '#8733d655', deep: '#2b1047' },
} as const;

const DIVISION_DECKS: Record<
  DivisionSlug,
  {
    label: string;
    watermark: string;
    cards: readonly DeckEventCard[];
  }
> = {
  astra: {
    label: BRAND.divisions.ASTRA,
    watermark: 'ASTRA',
    cards: [
      {
        id: 'astra-best-manager',
        title: 'Best Manager',
        category: 'ASTRA · Management',
        image: '/images/astra-temple.png',
        imagePosition: '50% 18%',
        ...PALETTES.gold,
      },
      {
        id: 'astra-finance',
        title: 'Finance',
        category: 'ASTRA · Management',
        image: '/images/astra-temple.png',
        imagePosition: '68% 35%',
        ...PALETTES.amber,
      },
      {
        id: 'astra-marketing',
        title: 'Marketing',
        category: 'ASTRA · Management',
        image: '/images/astra-temple.png',
        imagePosition: '52% 26%',
        ...PALETTES.emerald,
      },
      {
        id: 'astra-hr',
        title: 'Human Resource',
        category: 'ASTRA · Management',
        image: '/images/astra-temple.png',
        imagePosition: '35% 32%',
        ...PALETTES.sapphire,
      },
      {
        id: 'astra-business-quiz',
        title: 'Business Quiz',
        category: 'ASTRA · Management',
        image: '/images/astra-temple.png',
        imagePosition: '60% 15%',
        ...PALETTES.amethyst,
      },
      {
        id: 'astra-best-management-team',
        title: 'Best Management Team',
        category: 'ASTRA · Management',
        image: '/images/astra-temple.png',
        imagePosition: '28% 24%',
        ...PALETTES.indigo,
      },
    ],
  },
  tatva: {
    label: BRAND.divisions.TATVA,
    watermark: 'TATVA',
    cards: [
      {
        id: 'tatva-coding',
        title: 'Coding',
        category: 'TATVA · IT',
        image: '/images/yakshagana.png',
        imagePosition: '50% 14%',
        ...PALETTES.gold,
      },
      {
        id: 'tatva-web-designing',
        title: 'Web Designing',
        category: 'TATVA · IT',
        image: '/images/yakshagana.png',
        imagePosition: '42% 22%',
        ...PALETTES.amber,
      },
      {
        id: 'tatva-it-quiz',
        title: 'IT Quiz',
        category: 'TATVA · IT',
        image: '/images/yakshagana.png',
        imagePosition: '56% 18%',
        ...PALETTES.indigo,
      },
      {
        id: 'tatva-it-manager',
        title: 'IT Manager',
        category: 'TATVA · IT',
        image: '/images/yakshagana.png',
        imagePosition: '48% 36%',
        ...PALETTES.amethyst,
      },
      {
        id: 'tatva-gaming',
        title: 'Gaming',
        category: 'TATVA · IT',
        image: '/images/yakshagana.png',
        imagePosition: '54% 28%',
        ...PALETTES.sapphire,
      },
      {
        id: 'tatva-product-launch',
        title: 'Product Launch',
        category: 'TATVA · IT',
        image: '/images/yakshagana.png',
        imagePosition: '45% 18%',
        ...PALETTES.emerald,
      },
    ],
  },
  cultural: {
    label: 'Cultural Events',
    watermark: 'CULTURAL',
    cards: [
      {
        id: 'cultural-group-singing',
        title: 'Group Singing',
        category: 'Cultural',
        image: '/images/bharatanatyam.png',
        imagePosition: '50% 14%',
        ...PALETTES.gold,
      },
      {
        id: 'cultural-solo-dance',
        title: 'Solo Dance',
        category: 'Cultural',
        image: '/images/bharatanatyam.png',
        imagePosition: '48% 26%',
        ...PALETTES.amber,
      },
      {
        id: 'cultural-group-dance',
        title: 'Group Dance',
        category: 'Cultural',
        image: '/images/yakshagana.png',
        imagePosition: '50% 18%',
        ...PALETTES.indigo,
      },
      {
        id: 'cultural-corporate-walk',
        title: 'Corporate Walk',
        category: 'Cultural',
        image: '/images/astra-temple.png',
        imagePosition: '50% 24%',
        ...PALETTES.silver,
      },
      {
        id: 'cultural-reel-making',
        title: 'Reel Making',
        category: 'Cultural',
        image: '/images/astra-temple.png',
        imagePosition: '36% 20%',
        ...PALETTES.amethyst,
      },
      {
        id: 'cultural-treasure-hunt',
        title: 'Treasure Hunt',
        category: 'Cultural',
        image: '/images/yakshagana.png',
        imagePosition: '48% 20%',
        ...PALETTES.sapphire,
      },
      {
        id: 'cultural-gully-cricket',
        title: 'Gully Cricket',
        category: 'Cultural',
        image: '/images/bharatanatyam.png',
        imagePosition: '52% 16%',
        ...PALETTES.emerald,
      },
    ],
  },
};

const DIVISION_TABS: readonly { slug: DivisionSlug; label: string }[] = [
  { slug: 'astra', label: 'Management' },
  { slug: 'tatva', label: 'Technical' },
  { slug: 'cultural', label: 'Cultural' },
];

function isDivisionSlug(value: string | undefined): value is DivisionSlug {
  return value === 'astra' || value === 'tatva' || value === 'cultural';
}

export function Events() {
  const [query] = useSearchParams();
  const raw = query.get('division')?.toLowerCase();
  const activeDivision: DivisionSlug = isDivisionSlug(raw) ? raw : 'astra';
  const deck = DIVISION_DECKS[activeDivision];

  return (
    <div className="division-deck-page">
      <div className="deck-topbar">
        <Link to="/" className="fest-text-link">
          <ArrowIcon back /> Back
        </Link>
        <nav className="deck-tabs" aria-label="Event divisions">
          {DIVISION_TABS.map((tab) => (
            <Link
              key={tab.slug}
              to={'/events?division=' + tab.slug}
              aria-current={tab.slug === activeDivision ? 'page' : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="deck-heading">
        <p className="fest-label">Yugantar · 2027</p>
        <h1>{deck.label}</h1>
      </div>

      <EventDeck
        key={activeDivision}
        divisionLabel={deck.label}
        watermark={deck.watermark}
        cards={deck.cards}
      />
    </div>
  );
}
