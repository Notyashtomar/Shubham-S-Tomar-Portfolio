import { useCallback, useEffect, useId, useRef, useState } from "react";
import { certifications, education, trajectory, type Certification } from "../data/content";
import { prefersCoarsePointer } from "../lib/pointer";

function CertPill({
  item,
  open,
  onActivate,
  onDeactivate,
  onToggle,
}: {
  item: Certification;
  open: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onToggle: () => void;
}) {
  const id = useId();
  const tipId = `${id}-tip`;
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <button
      ref={ref}
      type="button"
      className={`cert-pill${open ? " is-open" : ""}`}
      aria-expanded={open}
      aria-describedby={open ? tipId : undefined}
      onMouseEnter={() => {
        if (!prefersCoarsePointer()) onActivate();
      }}
      onMouseLeave={() => {
        if (!prefersCoarsePointer() && document.activeElement !== ref.current) onDeactivate();
      }}
      onFocus={onActivate}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (ref.current?.contains(next)) return;
        onDeactivate();
      }}
      onClick={() => {
        if (prefersCoarsePointer()) onToggle();
        else onActivate();
      }}
    >
      <span className="cert-pill__name">{item.name}</span>
      <span id={tipId} className="cert-pill__tip" aria-hidden={!open}>
        <span className="cert-pill__tip-inner">{item.blurb}</span>
      </span>
    </button>
  );
}

export function Trajectory() {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const cloudRef = useRef<HTMLDivElement>(null);

  const activate = useCallback((key: string) => setOpenKey(key), []);
  const deactivate = useCallback((key: string) => {
    setOpenKey((prev) => (prev === key ? null : prev));
  }, []);
  const toggle = useCallback((key: string) => {
    setOpenKey((prev) => (prev === key ? null : key));
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!prefersCoarsePointer()) return;
      if (!cloudRef.current?.contains(event.target as Node)) setOpenKey(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <section className="section" id="trajectory" aria-labelledby="path-title">
      <div className="container">
        <p className="eyebrow reveal" data-reveal-delay="0">
          Chapter 06 — Trajectory
        </p>
        <h2 id="path-title" className="section-title reveal reveal--lift" data-reveal-delay="0.1">
          Path, not just posts
        </h2>
        <p className="section-lead reveal" data-reveal-delay="0.2">
          From airport operations to global network SME work to Microsoft Line-of-Business advisory—each
          chapter sharpened a different operational muscle.
        </p>

        <div className="path">
          {trajectory.map((item, index) => (
            <article
              className="path-item reveal"
              data-reveal-delay={(0.08 + index * 0.1).toFixed(2)}
              key={item.period + item.title}
            >
              <div className="path-item__period">{item.period}</div>
              <h3>{item.title}</h3>
              <div className="path-item__org">{item.org}</div>
              <p>{item.note}</p>
            </article>
          ))}
        </div>

        <hr className="divider" />

        <p className="eyebrow reveal" data-reveal-delay="0">
          Education
        </p>
        <div className="edu-grid">
          {education.map((ed, index) => (
            <article
              className="edu-card reveal"
              data-reveal-delay={(0.08 + index * 0.1).toFixed(2)}
              key={ed.school}
            >
              <h3>{ed.credential}</h3>
              <p className="meta">
                {ed.school} · {ed.period} · {ed.place}
              </p>
              <p>{ed.detail}</p>
            </article>
          ))}
        </div>

        <p className="eyebrow reveal" data-reveal-delay="0" style={{ marginTop: "2.5rem" }}>
          Certifications
        </p>
        <p className="section-lead reveal" data-reveal-delay="0.08" style={{ marginTop: "0.75rem" }}>
          Hover, focus, or tap a credential for how it maps to the stack—scope notes only, no invented dates.
        </p>
        <div
          className="cert-cloud reveal"
          data-reveal-delay="0.12"
          aria-label="Certifications"
          ref={cloudRef}
        >
          {certifications.map((c) => (
            <CertPill
              key={c.name}
              item={c}
              open={openKey === c.name}
              onActivate={() => activate(c.name)}
              onDeactivate={() => deactivate(c.name)}
              onToggle={() => toggle(c.name)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
