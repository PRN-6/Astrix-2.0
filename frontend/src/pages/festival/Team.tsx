import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowIcon, Mandala } from './Ornaments';

const groups = [
  {
    title: 'Festival coordination',
    path: 'M32 6 58 32 32 58 6 32Z M32 17 47 32 32 47 17 32Z M32 6V17M6 32H17M32 47V58M47 32H58',
    body: 'The coordinating team brings the two divisions together, aligning the programme, venues and volunteers across campus.',
  },
  {
    title: 'Technical events',
    path: 'M22 17 7 32 22 47M42 17 57 32 42 47M38 9 26 55',
    body: 'The TATVA team develops technical challenges, tests the tasks and helps participants understand the rules for each round.',
    division: 'TATVA',
  },
  {
    title: 'Management events',
    path: 'M8 53H56M13 44V35H21V44M28 44V26H36V44M43 44V17H51V44M9 25 28 10 34 14 51 5',
    body: 'The ASTRA team designs management challenges and works with judges to define what makes a strong decision or presentation.',
    division: 'ASTRA',
  },
  {
    title: 'Participant support',
    path: 'M12 44V28A20 20 0 0 1 52 28V44M12 29H21V45H12ZM52 29H43V45H52ZM52 44Q52 55 34 55H30',
    body: 'The support team guides participants through event selection and registration, checks team details and helps resolve questions about entries.',
  },
  {
    title: 'Design & technology',
    path: 'M7 20 18 8H46L57 20 32 56ZM7 20H57M18 8 24 20 32 56 40 20 46 8M24 20 32 8 40 20',
    body: 'Artists, designers and developers built the journey from orbit to the water stage. They also shape the festival identity, event guides and website.',
  },
  {
    title: 'Venue & hospitality',
    path: 'M6 27 32 8 58 27H6ZM12 32H52M17 32V50M27 32V50M37 32V50M47 32V50M12 50H52M7 56H57',
    body: 'The venue team prepares the spaces for each round, welcomes visitors and helps teams find their way between events.',
  },
];

export function Team() {
  const [active, setActive] = useState(0);
  return (
    <div className="team-page">
      <div className="team-intro">
        <div className="team-seal">
          <Mandala />
          <svg
            key={active}
            viewBox="0 0 64 64"
            stroke="currentColor"
            strokeWidth="1.7"
            fill="none"
            className="team-mark"
            aria-hidden="true"
          >
            <path d={groups[active]!.path} />
          </svg>
        </div>
        <p className="fest-label">Behind AJ ASTRIX 2.0</p>
        <h1>Our team</h1>
        <p>Meet the groups behind Yugantar at AJ Institute of Engineering and Technology.</p>
      </div>
      <div className="team-list">
        {groups.map(({ title, body, division }, i) => (
          <div className="team-row" key={title}>
            <h2>
              <button
                aria-controls={'group-' + i}
                aria-expanded={active === i}
                aria-disabled={active === i}
                onClick={() => setActive(i)}
              >
                <span className="fest-label">0{i + 1}</span>
                {title}
                <span className="fest-toggle" aria-hidden="true" />
              </button>
            </h2>
            <div id={'group-' + i} hidden={active !== i}>
              <p>{body}</p>
              {division && (
                <Link className="fest-text-link" to={'/events?division=' + division.toLowerCase()}>
                  Explore {division} <ArrowIcon />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
