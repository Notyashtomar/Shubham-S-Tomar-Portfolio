import { useCallback, useEffect, useId, useRef, useState } from "react";
import { toolkit, type ToolkitSkill } from "../data/content";
import { prefersCoarsePointer } from "../lib/pointer";

type ActiveKey = string | null;

function skillKey(domain: string, name: string) {
  return `${domain}::${name}`;
}

function ToolkitRow({
  domain,
  signal,
  items,
  rowIndex,
  activeKey,
  onActivate,
  onDeactivate,
  onToggle,
}: {
  domain: string;
  signal: string;
  items: ToolkitSkill[];
  rowIndex: number;
  activeKey: ActiveKey;
  onActivate: (key: string) => void;
  onDeactivate: (key: string) => void;
  onToggle: (key: string) => void;
}) {
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const rowRef = useRef<HTMLDivElement>(null);
  const active = items.find((item) => skillKey(domain, item.name) === activeKey) ?? null;

  return (
    <div
      className="toolkit-row reveal"
      data-reveal-delay={(0.1 + rowIndex * 0.09).toFixed(2)}
      ref={rowRef}
    >
      <div>
        <h3>{domain}</h3>
        <p className="signal">{signal}</p>
      </div>
      <div className="toolkit-skills">
        <div className="toolkit-items" role="list">
          {items.map((item) => {
            const key = skillKey(domain, item.name);
            const isOn = activeKey === key;
            const tagId = `${baseId}-${item.name.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
            return (
              <button
                key={item.name}
                id={tagId}
                type="button"
                role="listitem"
                className={`skill-tag${isOn ? " is-active" : ""}`}
                aria-expanded={isOn}
                aria-controls={panelId}
                onMouseEnter={() => {
                  if (!prefersCoarsePointer()) onActivate(key);
                }}
                onMouseLeave={() => {
                  if (prefersCoarsePointer()) return;
                  const el = document.getElementById(tagId);
                  if (el !== document.activeElement) onDeactivate(key);
                }}
                onFocus={() => onActivate(key)}
                onBlur={(event) => {
                  const next = event.relatedTarget as Node | null;
                  if (rowRef.current?.contains(next)) return;
                  onDeactivate(key);
                }}
                onClick={() => {
                  if (prefersCoarsePointer()) onToggle(key);
                  else onActivate(key);
                }}
              >
                {item.name}
              </button>
            );
          })}
        </div>
        <div
          id={panelId}
          className={`skill-detail${active ? " is-open" : ""}`}
          role="region"
          aria-live="polite"
          aria-hidden={!active}
        >
          <div className="skill-detail__inner">
            {active ? (
              <>
                <span className="skill-detail__name">{active.name}</span>
                <p className="skill-detail__blurb">{active.blurb}</p>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Toolkit() {
  const [activeKey, setActiveKey] = useState<ActiveKey>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const onActivate = useCallback((key: string) => setActiveKey(key), []);
  const onDeactivate = useCallback((key: string) => {
    setActiveKey((prev) => (prev === key ? null : prev));
  }, []);
  const onToggle = useCallback((key: string) => {
    setActiveKey((prev) => (prev === key ? null : key));
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!prefersCoarsePointer()) return;
      if (!mapRef.current?.contains(event.target as Node)) setActiveKey(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <section className="section" id="toolkit" aria-labelledby="toolkit-title">
      <div className="container">
        <p className="eyebrow reveal" data-reveal-delay="0">
          Chapter 05 — Toolkit
        </p>
        <h2 id="toolkit-title" className="section-title reveal reveal--lift" data-reveal-delay="0.1">
          Capability map
        </h2>
        <p className="section-lead reveal" data-reveal-delay="0.2">
          Tools grouped by how they show up in real work—fabric, cloud estate, service reliability, and
          documentation that keeps teams aligned. Hover, focus, or tap a skill for context.
        </p>
        <div className="toolkit-map" ref={mapRef}>
          {toolkit.map((row, index) => (
            <ToolkitRow
              key={row.domain}
              domain={row.domain}
              signal={row.signal}
              items={row.items}
              rowIndex={index}
              activeKey={activeKey}
              onActivate={onActivate}
              onDeactivate={onDeactivate}
              onToggle={onToggle}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
