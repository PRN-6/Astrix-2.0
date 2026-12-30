import { Link, useSearchParams } from 'react-router-dom';
import { BRAND, type EventCategory } from '@astrix/shared';
import { AstraEmblem, TatvaLotus } from '../../components/DivisionMarks';
import { ArrowIcon, Mandala } from './Ornaments';
import { Warmup } from './Warmup';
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
    motto: string;
    description: string;
    warmup?: EventCategory;
    cards: readonly DeckEventCard[];
  }
> = {
  astra: {
    label: BRAND.divisions.ASTRA,
    watermark: 'ASTRA',
    motto: 'Dream · Compete · Conquer',
    description:
      'Weigh a risk, make a case and decide where to put limited resources. ASTRA is the management division of AJ ASTRIX 2.0.',
    warmup: 'ASTRA',
    cards: [
      {
        id: 'astra-best-manager',
        title: 'Best Manager',
        category: 'Leadership Track',
        image: '/images/astra-temple.png',
        imagePosition: '50% 18%',
        ...PALETTES.gold,
      },
      {
        id: 'astra-finance',
        title: 'Finance',
        category: 'Finance Track',
        image: '/images/astra-temple.png',
        imagePosition: '68% 35%',
        ...PALETTES.amber,
      },
      {
        id: 'astra-strategy',
        title: 'Strategy',
        category: 'Decision Track',
        image: '/images/astra-temple.png',
        imagePosition: '28% 24%',
        ...PALETTES.indigo,
      },
      {
        id: 'astra-operations',
        title: 'Operations',
        category: 'Operations Track',
        image: '/images/astra-temple.png',
        imagePosition: '46% 42%',
        ...PALETTES.silver,
      },
      {
        id: 'astra-quiz',
        title: 'Business Quiz',
        category: 'Knowledge Track',
        image: '/images/astra-temple.png',
        imagePosition: '60% 15%',
        ...PALETTES.amethyst,
      },
      {
        id: 'astra-hr',
        title: 'Human Resources',
        category: 'HR Track',
        image: '/images/astra-temple.png',
        imagePosition: '35% 32%',
        ...PALETTES.sapphire,
      },
      {
        id: 'astra-marketing',
        title: 'Marketing',
        category: 'Marketing Track',
        image: '/images/astra-temple.png',
        imagePosition: '52% 26%',
        ...PALETTES.emerald,
      },
    ],
  },
  tatva: {
    label: BRAND.divisions.TATVA,
    watermark: 'TATVA',
    motto: 'Explore · Express · Evolve',
    description:
      'Find the bug, spot the pattern or design a better solution. TATVA is the technical division of AJ ASTRIX 2.0.',
    warmup: 'TATVA',
    cards: [
      {
        id: 'tatva-hackathon',
        title: 'Hackathon',
        category: 'Build Track',
        image: '/images/yakshagana.png',
        imagePosition: '50% 14%',
        ...PALETTES.gold,
      },
      {
        id: 'tatva-coding',
        title: 'Coding',
        category: 'Algorithms Track',
        image: '/images/yakshagana.png',
        imagePosition: '42% 22%',
        ...PALETTES.amber,
      },
      {
        id: 'tatva-ai',
        title: 'AI & Data',
        category: 'Data Track',
        image: '/images/yakshagana.png',
        imagePosition: '56% 18%',
        ...PALETTES.indigo,
      },
      {
        id: 'tatva-security',
        title: 'Cyber Challenge',
        category: 'Security Track',
        image: '/images/yakshagana.png',
        imagePosition: '48% 36%',
        ...PALETTES.silver,
      },
      {
        id: 'tatva-quiz',
        title: 'Tech Quiz',
        category: 'Knowledge Track',
        image: '/images/yakshagana.png',
        imagePosition: '54% 28%',
        ...PALETTES.amethyst,
      },
      {
        id: 'tatva-web',
        title: 'Web Design',
        category: 'Frontend Track',
        image: '/images/yakshagana.png',
        imagePosition: '45% 18%',
        ...PALETTES.sapphire,
      },
      {
        id: 'tatva-debugging',
        title: 'Debugging',
        category: 'Systems Track',
        image: '/images/yakshagana.png',
        imagePosition: '52% 24%',
        ...PALETTES.emerald,
      },
    ],
  },
  cultural: {
    label: 'Cultural Events',
    watermark: 'CULTURAL',
    motto: 'Rhythm · Expression · Heritage',
    description:
      'Classical movement, live music, theatre and storytelling celebrating the heritage of YUGANTAR 2027.',
    cards: [
      {
        id: 'cultural-classical',
        title: 'Classical Dance',
        category: 'Dance Track',
        image: '/images/bharatanatyam.png',
        imagePosition: '50% 14%',
        ...PALETTES.gold,
      },
      {
        id: 'cultural-group-dance',
        title: 'Group Dance',
        category: 'Ensemble Track',
        image: '/images/yakshagana.png',
        imagePosition: '50% 18%',
        ...PALETTES.amber,
      },
      {
        id: 'cultural-music',
        title: 'Live Music',
        category: 'Music Track',
        image: '/images/astra-temple.png',
        imagePosition: '50% 24%',
        ...PALETTES.indigo,
      },
      {
        id: 'cultural-fashion',
        title: 'Heritage Walk',
        category: 'Stage Track',
        image: '/images/bharatanatyam.png',
        imagePosition: '48% 26%',
        ...PALETTES.silver,
      },
      {
        id: 'cultural-photo',
        title: 'Photography',
        category: 'Visual Track',
        image: '/images/astra-temple.png',
        imagePosition: '36% 20%',
        ...PALETTES.amethyst,
      },
      {
        id: 'cultural-theatre',
        title: 'Theatre',
        category: 'Drama Track',
        image: '/images/yakshagana.png',
        imagePosition: '48% 20%',
        ...PALETTES.sapphire,
      },
      {
        id: 'cultural-vocals',
        title: 'Solo Vocals',
        category: 'Vocal Track',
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

const divisions = {
  TATVA: { image: '/images/yakshagana.png', Mark: TatvaLotus },
  ASTRA: { image: '/images/astra-temple.png', Mark: AstraEmblem },
};

function Poster({ name }: { name: EventCategory }) {
  const { image, Mark } = divisions[name];
  return (
    <Link
      to={'/events?division=' + name.toLowerCase()}
      className="division-poster"
      data-division={name}
    >
      <img className="division-image" src={image} alt="" decoding="async" />
      <span className="division-brand">
        <Mark />
        <span className="division-name">{name}</span>
        <span className="fest-label">{BRAND.divisions[name]}</span>
      </span>
      <span className="division-enter">
        <ArrowIcon />
      </span>
    </Link>
  );
}

function isDivisionSlug(value: string | undefined): value is DivisionSlug {
  return value === 'astra' || value === 'tatva' || value === 'cultural';
}

export function Events() {
  const [query] = useSearchParams();
  const raw = query.get('division')?.toLowerCase();
  if (isDivisionSlug(raw)) {
    const deck = DIVISION_DECKS[raw];
    return (
      <div className="division-deck-page">
        <div className="deck-topbar">
          <Link to="/events" className="fest-text-link">
            <ArrowIcon back /> All events
          </Link>
          <nav className="deck-tabs" aria-label="Event divisions">
            {DIVISION_TABS.map((tab) => (
              <Link
                key={tab.slug}
                to={'/events?division=' + tab.slug}
                aria-current={tab.slug === raw ? 'page' : undefined}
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
          key={raw}
          divisionLabel={deck.label}
          watermark={deck.watermark}
          motto={deck.motto}
          cards={deck.cards}
        />

        {deck.warmup && (
          <div className="deck-warmup">
            <p className="deck-warmup-copy">{deck.description}</p>
            <Warmup key={deck.warmup} division={deck.warmup} />
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="events-page">
      <div className="fest-center-heading">
        <p className="fest-label">Yugantar · 2027</p>
        <h1>Events</h1>
      </div>
      <div className="division-pair">
        <Poster name="TATVA" />
        <Poster name="ASTRA" />
      </div>
      <div className="events-cultural-link">
        <Link to="/events?division=cultural" className="fest-home">
          Explore Cultural Events <ArrowIcon />
        </Link>
      </div>
      <p className="events-note">
        Choose a division to browse the event deck. The 2027 lineup is yet to be announced.
      </p>
      <div className="events-ornament">
        <Mandala />
      </div>
    </div>
  );
}
