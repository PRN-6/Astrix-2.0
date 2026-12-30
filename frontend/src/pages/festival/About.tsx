import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '@astrix/shared';
import { ArrowIcon } from './Ornaments';

const dances = [
  {
    name: 'Yakshagana',
    state: 'Karnataka',
    image: '/images/yakshagana.png',
    story:
      'The first dancer rises from the water in a towering headdress. The painted eyes, sweeping gestures and stamping feet introduce TATVA.',
  },
  {
    name: 'Bharatanatyam',
    state: 'Tamil Nadu',
    image: '/images/bharatanatyam.png',
    story:
      'As the flames pass over the first costume, red silk opens into a fan. A bent knee, a turned gaze and a precise hand gesture introduce ASTRA.',
  },
];

export function About() {
  const [active, setActive] = useState(0);
  const dance = dances[active]!;
  return (
    <div className="about-page">
      <article className="about-story">
        <p className="fest-label">About AJ ASTRIX 2.0</p>
        <h1>Yugantar</h1>
        <p className="about-caption">
          <span lang="hi">{BRAND.devanagariName}</span> A change of era
        </p>
        <p>AJ ASTRIX returns for its second edition in 2027 at {BRAND.institution} in Mangaluru.</p>
        <p>
          This year, two Indian dance traditions introduce the festival’s two divisions. Yakshagana
          opens TATVA, the technical events. Bharatanatyam takes the stage for ASTRA, the management
          events.
        </p>
        <div className="about-actions">
          <Link className="fest-action" to="/events">
            Explore events <ArrowIcon />
          </Link>
          <Link className="fest-text-link" to="/team">
            Our team <ArrowIcon />
          </Link>
        </div>
      </article>
      <figure className="about-portrait">
        <img
          src={dance.image}
          alt={dance.name + ' dancer on the firelit water stage'}
          key={dance.name}
        />
        <figcaption>
          <div aria-live="polite">
            <span className="fest-label">
              {dance.state} · 0{active + 1} / 02
            </span>
            <h2>{dance.name}</h2>
            <p>{dance.story}</p>
          </div>
          <button
            className="portrait-swap"
            aria-label={'Show ' + dances[1 - active]!.name}
            onClick={() => setActive(1 - active)}
          >
            <ArrowIcon back={active === 1} />
          </button>
        </figcaption>
      </figure>
    </div>
  );
}
