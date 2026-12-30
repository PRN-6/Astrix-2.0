import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ArrowIcon, Mandala } from './Ornaments';

const questions = [
  [
    'What is AJ ASTRIX 2.0?',
    'AJ ASTRIX 2.0 is the second edition of the technical and management festival at AJ Institute of Engineering and Technology. The 2027 theme is Yugantar, meaning a change of era.',
  ],
  [
    'When and where is the festival?',
    'The festival is planned for 2027 at AJ Institute of Engineering and Technology, Kottara Chowki, Mangaluru, Karnataka. Exact dates and room assignments have yet to be announced.',
  ],
  [
    'What’s the difference between TATVA and ASTRA?',
    'TATVA is the technical division. ASTRA is the management division. Visit Events to try a short practice challenge for either one.',
  ],
  [
    'How do I register?',
    'Registration has yet to open. When the programme is published, check your event’s eligibility, team size and entry requirements before you sign up.',
  ],
  [
    'Can I enter on my own or with a team?',
    'The format depends on the event. Individual events accept one participant. For team events, check the minimum and maximum team size before choosing your teammates.',
  ],
  [
    'What details should I have ready?',
    'Keep your college name, student number (USN), email address and phone number handy. For a team entry, check each member’s name and USN against their college records.',
  ],
  [
    'How much does it cost to enter?',
    'Entry fees have yet to be published. Check the official listing for your event before making a payment.',
  ],
  [
    'Do practice challenges count as entries?',
    'No. Practice scores stay on this page and have no effect on registration, eligibility or judging.',
  ],
  [
    'Can I browse without the 3D experience?',
    'Yes. Use the links at the top of this page to browse the festival. On the home page, open the menu in the upper right to reach the same pages.',
  ],
] as const;
export function FAQ() {
  const [term, setTerm] = useState('');
  const matches = questions.filter((pair) =>
    pair.join(' ').toLowerCase().includes(term.trim().toLowerCase()),
  );
  return (
    <div className="faq-page">
      <div className="faq-intro">
        <div className="faq-engraving">
          <Mandala />
        </div>
        <p className="fest-label">Participant guide</p>
        <h1>FAQ</h1>
        <p>Frequently asked questions</p>
        <label className="faq-search">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.6"
          >
            <circle cx="10.5" cy="10.5" r="6.8" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            type="search"
            aria-label="Search questions"
            placeholder="Search questions"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>
        <Link className="fest-text-link" to="/events">
          Browse events <ArrowIcon />
        </Link>
      </div>
      <div className="faq-list">
        {matches.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <span className="fest-toggle" aria-hidden="true" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
        {!matches.length && (
          <div className="faq-empty" role="status">
            <p>No matching questions.</p>
            <button className="fest-text-link" onClick={() => setTerm('')}>
              Clear search <ArrowIcon />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
