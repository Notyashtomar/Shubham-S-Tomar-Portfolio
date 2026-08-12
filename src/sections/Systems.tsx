import { useCallback, useEffect, useId, useRef, useState } from "react";
import { caseStudies, techTagHint, type CaseStudy } from "../data/content";
import { useCountUp } from "../hooks/useCountUp";
import { prefersCoarsePointer } from "../lib/pointer";

function TechTag({
  tag,
  open,
  onActivate,
  onDeactivate,
  onToggle,
}: {
  tag: string;
  open: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onToggle: () => void;
}) {
  const id = useId();
  const tipId = `${id}-tip`;
  const ref = useRef<HTMLButtonElement>(null);
  const hint = techTagHint(tag);

  return (
    <button
      ref={ref}
      type="button"
      className={`tech-tag${open ? " is-open" : ""}`}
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
      <span className="tech-tag__label">{tag}</span>
      <span id={tipId} className="tech-tag__tip" aria-hidden={!open}>
        <span className="tech-tag__tip-inner">{hint}</span>
      </span>
    </button>
  );
}

function CasePanels({ study }: { study: CaseStudy }) {
  const [openTag, setOpenTag] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenTag(null);
  }, [study.id]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!prefersCoarsePointer()) return;
      if (!rowRef.current?.contains(event.target as Node)) setOpenTag(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div className="case__panels">
      <div className="panel">
        <h4>Problem</h4>
        <p>{study.problem}</p>
      </div>
      <div className="panel">
        <h4>Objective</h4>
        <p>{study.objective}</p>
      </div>
      <div className="panel">
        <h4>System</h4>
        <p>{study.system}</p>
      </div>
      <div className="panel">
        <h4>Thinking</h4>
        <p>{study.thinking}</p>
      </div>
      <div className="panel">
        <h4>Result</h4>
        <p>{study.result}</p>
      </div>
      <div className="panel">
        <h4>Role</h4>
        <p>{study.roleDetail}</p>
        <div className="tech-row" aria-label="Technologies" ref={rowRef}>
          {study.technology.map((t) => (
            <TechTag
              key={t}
              tag={t}
              open={openTag === t}
              onActivate={() => setOpenTag(t)}
              onDeactivate={() => setOpenTag((prev) => (prev === t ? null : prev))}
              onToggle={() => setOpenTag((prev) => (prev === t ? null : t))}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CaseMetricTile({
  value,
  label,
  detail,
  open,
  onActivate,
  onDeactivate,
  onToggle,
}: {
  value: string;
  label: string;
  detail: string;
  open: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onToggle: () => void;
}) {
  const id = useId();
  const detailId = `${id}-detail`;
  const ref = useRef<HTMLButtonElement>(null);
  const [inView, setInView] = useState(false);
  const display = useCountUp(value, inView);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className={`case__metric${open ? " is-open" : ""}`}
      aria-expanded={open}
      aria-controls={detailId}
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
      <span className="metric" aria-label={value}>
        {display}
      </span>
      <span className="case__metric-label">{label}</span>
      <span
        id={detailId}
        className={`case__metric-detail${open ? " is-open" : ""}`}
        aria-hidden={!open}
      >
        <span className="case__metric-detail-inner">{detail}</span>
      </span>
    </button>
  );
}

function CaseMetrics({
  studyId,
  metrics,
}: {
  studyId: string;
  metrics: CaseStudy["metrics"];
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const activate = useCallback((key: string) => setOpenKey(key), []);
  const deactivate = useCallback((key: string) => {
    setOpenKey((prev) => (prev === key ? null : prev));
  }, []);
  const toggle = useCallback((key: string) => {
    setOpenKey((prev) => (prev === key ? null : key));
  }, []);

  useEffect(() => {
    setOpenKey(null);
  }, [studyId]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!prefersCoarsePointer()) return;
      if (!wrapRef.current?.contains(event.target as Node)) setOpenKey(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div className="case__metrics" ref={wrapRef}>
      {metrics.map((m) => {
        const key = `${studyId}:${m.label}`;
        return (
          <CaseMetricTile
            key={key}
            value={m.value}
            label={m.label}
            detail={m.detail}
            open={openKey === key}
            onActivate={() => activate(key)}
            onDeactivate={() => deactivate(key)}
            onToggle={() => toggle(key)}
          />
        );
      })}
    </div>
  );
}

export function Systems() {
  const flagship = caseStudies.find((c) => c.flagship)!;
  const supporting = caseStudies.filter((c) => !c.flagship);
  const [activeId, setActiveId] = useState(supporting[0]?.id ?? "");
  const active = supporting.find((c) => c.id === activeId) ?? supporting[0];

  return (
    <section className="section" id="systems" aria-labelledby="systems-title">
      <div className="container">
        <p className="eyebrow reveal" data-reveal-delay="0">
          Chapter 03 — Systems
        </p>
        <h2 id="systems-title" className="section-title reveal reveal--lift" data-reveal-delay="0.1">
          Work that held under load
        </h2>
        <p className="section-lead reveal" data-reveal-delay="0.2">
          Not a résumé dump—case studies built from roles where networks, Microsoft estates, and service
          operations had to stay measurable. Hover or tap a metric for context.
        </p>

        <div className="systems-layout">
          <article className="case case--flagship reveal" id={flagship.id}>
            <div className="case__aside">
              <p className="eyebrow">{flagship.chapter} system</p>
              <h3 className="case__role">{flagship.role}</h3>
              <p className="case__company">{flagship.company}</p>
              <p className="case__meta">
                {flagship.period}
                <br />
                {flagship.place}
              </p>
              <CaseMetrics studyId={flagship.id} metrics={flagship.metrics} />
            </div>
            <CasePanels study={flagship} />
          </article>

          <div>
            <p className="eyebrow reveal">Supporting systems</p>
            <div
              className="support-grid reveal"
              style={{ marginTop: "1.25rem" }}
              role="tablist"
              aria-label="Supporting case studies"
            >
              {supporting.map((c) => {
                const selected = c.id === active?.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className="support-card"
                    style={{
                      textAlign: "left",
                      width: "100%",
                      cursor: "pointer",
                      borderTopColor: selected ? "var(--accent)" : "var(--ink)",
                      outline: selected ? "1px solid rgba(196,97,42,0.35)" : undefined,
                    }}
                    onClick={() => setActiveId(c.id)}
                  >
                    <p className="eyebrow">{c.chapter}</p>
                    <h3>{c.role}</h3>
                    <p className="metric-inline">{c.company}</p>
                    <p style={{ marginTop: "0.75rem" }}>{c.result}</p>
                  </button>
                );
              })}
            </div>

            {active && (
              <article
                className="case reveal"
                style={{ marginTop: "1.75rem" }}
                id={active.id}
                role="tabpanel"
              >
                <div className="case__aside">
                  <p className="eyebrow">Deep dive</p>
                  <h3 className="case__role">{active.role}</h3>
                  <p className="case__company">{active.company}</p>
                  <p className="case__meta">
                    {active.period}
                    <br />
                    {active.place}
                  </p>
                  <CaseMetrics studyId={active.id} metrics={active.metrics} />
                </div>
                <CasePanels study={active} />
              </article>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
