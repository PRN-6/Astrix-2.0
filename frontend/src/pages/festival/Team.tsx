import { useState } from 'react';
import { Mandala } from './Ornaments';
import { TEAM_SECTIONS, type TeamMember } from './teamData';

function MemberCard({ member }: { member: TeamMember }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showPhoto = Boolean(member.photo && !imageFailed);

  return (
    <article className="team-card">
      <div className="team-portrait">
        {showPhoto ? (
          <img
            src={member.photo}
            alt={member.name}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="team-monogram" aria-hidden="true">
            <Mandala />
            <span>{member.initials}</span>
          </div>
        )}
        <div className="team-portrait-fade" aria-hidden="true" />
      </div>
      <div className="team-meta">
        <h3>{member.name}</h3>
        <p className="team-role">{member.role}</p>
      </div>
    </article>
  );
}

function PlaceholderCard({ sectionTitle }: { sectionTitle: string }) {
  return (
    <article className="team-card team-card-placeholder" aria-label={`${sectionTitle} coming soon`}>
      <div className="team-portrait">
        <div className="team-monogram team-monogram-muted" aria-hidden="true">
          <Mandala />
          <span className="team-plus">+</span>
        </div>
      </div>
      <div className="team-meta">
        <h3>To be announced</h3>
        <p className="team-role">{sectionTitle}</p>
      </div>
    </article>
  );
}

export function Team() {
  return (
    <div className="team-directory">
      <header className="team-header">
        <p className="fest-label">Behind AJ ASTRIX 2.0</p>
        <h1>Our Team</h1>
        <p>
          The faculty and student teams guiding Yugantar at AJ Institute of Engineering and
          Technology.
        </p>
      </header>

      <div className="team-sections">
        {TEAM_SECTIONS.map((section) => (
          <section
            key={section.id}
            className="team-section"
            aria-labelledby={`team-heading-${section.id}`}
          >
            <h2 id={`team-heading-${section.id}`} className="team-section-heading">
              <span className="team-bar" aria-hidden="true" />
              <span>{section.title}</span>
            </h2>

            <div className="team-grid">
              {section.members.length > 0
                ? section.members.map((member) => <MemberCard key={member.id} member={member} />)
                : Array.from({ length: section.placeholderCount ?? 2 }, (_, index) => (
                    <PlaceholderCard
                      key={`${section.id}-placeholder-${index}`}
                      sectionTitle={section.title}
                    />
                  ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
