import { person, whatsappHref } from "../data/content";

export function Connect() {
  const wa = whatsappHref();

  return (
    <section className="section connect" id="connect" aria-labelledby="connect-title">
      <div className="container">
        <div className="connect__stage reveal reveal--lift" data-reveal-delay="0">
          <div className="connect__glow" aria-hidden="true" />
          <p className="eyebrow connect__stagger" style={{ ["--stagger" as string]: "0" }}>
            Chapter 07 — Connect
          </p>
          <h2
            id="connect-title"
            className="connect__headline connect__stagger"
            style={{ ["--stagger" as string]: "1" }}
          >
            Let&apos;s keep systems honest.
          </h2>
          <p className="connect__copy connect__stagger" style={{ ["--stagger" as string]: "2" }}>
            If you need someone who can move between routing overlays, Microsoft 365 estates, and the
            rituals that protect SLA—reach out. Happy to talk roles, systems, or a specific incident
            pattern you&apos;re trying to tame.
          </p>
          <div
            className="connect__actions connect__stagger"
            style={{ ["--stagger" as string]: "3" }}
          >
            <a className="btn btn--accent" href={`mailto:${person.email}`}>
              Email Shubham
            </a>
            <a
              className="btn btn--ghost"
              href={person.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a className="btn btn--ghost" href={wa} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <a className="btn btn--ghost" href={person.resumeHref} download>
              Download resume
            </a>
          </div>
          <div className="connect__rule" aria-hidden="true" />
          <dl className="connect__details connect__stagger" style={{ ["--stagger" as string]: "4" }}>
            <div className="connect__item">
              <dt>Email</dt>
              <dd>
                <a
                  className="connect__link connect__link--cta"
                  href={`mailto:${person.email}`}
                  aria-label={`Email me at ${person.email}`}
                  title={person.email}
                >
                  {person.emailLabel}
                </a>
              </dd>
            </div>
            <div className="connect__item connect__item--phone">
              <dt>Phone</dt>
              <dd>
                <ul className="connect__phones">
                  {person.phones.map((p) => (
                    <li key={p.tel}>
                      <a
                        className="connect__phone"
                        href={`tel:${p.tel}`}
                        aria-label={`${p.region} ${p.display}`}
                      >
                        <span className="connect__flag" aria-hidden="true">
                          {p.flag}
                        </span>
                        <span className="connect__phone-text">
                          <span className="connect__region">{p.region}</span>
                          <span className="connect__number">{p.display}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className="connect__item">
              <dt>WhatsApp</dt>
              <dd>
                <a
                  className="connect__link"
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Message on WhatsApp
                </a>
              </dd>
            </div>
            <div className="connect__item">
              <dt>LinkedIn</dt>
              <dd>
                <a
                  className="connect__link connect__link--cta"
                  href={person.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Let's Connect on LinkedIn — opens Shubham's profile in a new tab"
                  title="linkedin.com/in/shubhamstomar"
                >
                  {person.linkedinLabel}
                </a>
              </dd>
            </div>
            <div className="connect__item">
              <dt>Location</dt>
              <dd>
                <span className="connect__plain">{person.location}</span>
              </dd>
            </div>
          </dl>
        </div>
        <footer className="footer reveal" data-reveal-delay="0.1">
          <span>
            © {new Date().getFullYear()} {person.name}
          </span>
          <span>
            <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            {" · "}
            <a href={wa} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            {" · "}
            <a href={person.resumeHref} download>
              Resume
            </a>
          </span>
        </footer>
      </div>
    </section>
  );
}
