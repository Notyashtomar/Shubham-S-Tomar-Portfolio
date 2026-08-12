import { useCallback, useEffect, useId, useRef, useState } from "react";
import { impactStats, type ImpactStat } from "../data/content";
import { useCountUp } from "../hooks/useCountUp";

function ImpactCell({
  stat,
  index,
  open,
  onToggle,
  onDeactivate,
}: {
  stat: ImpactStat;
  index: number;
  open: boolean;
  onToggle: () => void;
  onDeactivate: () => void;
}) {
  const id = useId();
  const detailId = `${id}-detail`;
  const cellRef = useRef<HTMLButtonElement>(null);
  const [inView, setInView] = useState(false);
  const display = useCountUp(stat.value, inView);

  useEffect(() => {
    const el = cellRef.current;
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
      ref={cellRef}
      type="button"
      className={`impact-cell reveal${open ? " is-open" : ""}`}
      data-reveal-delay={(0.08 + index * 0.1).toFixed(2)}
      aria-expanded={open}
      aria-controls={detailId}
      onClick={onToggle}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (cellRef.current?.contains(next)) return;
        onDeactivate();
      }}
    >
      <div className="metric" aria-label={stat.value}>
        {display}
      </div>
      <strong>{stat.label}</strong>
      <span className="impact-cell__context">{stat.context}</span>
      <div
        id={detailId}
        className={`impact-cell__detail${open ? " is-open" : ""}`}
        aria-hidden={!open}
      >
        <div className="impact-cell__detail-inner">
          <p>{stat.detail}</p>
        </div>
      </div>
    </button>
  );
}

export function Impact() {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const deactivate = useCallback((key: string) => {
    setOpenKey((prev) => (prev === key ? null : prev));
  }, []);
  const toggle = useCallback((key: string) => {
    setOpenKey((prev) => (prev === key ? null : key));
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!boardRef.current?.contains(event.target as Node)) setOpenKey(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <section className="section" id="impact" aria-labelledby="impact-title">
      <div className="container">
        <p className="eyebrow reveal" data-reveal-delay="0">
          Chapter 04 — Impact
        </p>
        <h2 id="impact-title" className="section-title reveal reveal--lift" data-reveal-delay="0.1">
          Numbers the work earned
        </h2>
        <p className="section-lead reveal" data-reveal-delay="0.2">
          Every figure below appears on the source résumé. Tap or click a cell for the role behind
          the number—no invented KPIs.
        </p>
        <div className="impact-board" ref={boardRef}>
          {impactStats.map((stat, index) => {
            const key = stat.label;
            return (
              <ImpactCell
                key={key}
                stat={stat}
                index={index}
                open={openKey === key}
                onToggle={() => toggle(key)}
                onDeactivate={() => deactivate(key)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
