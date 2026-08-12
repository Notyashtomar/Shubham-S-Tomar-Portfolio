import { useCallback, useEffect, useId, useRef, useState } from "react";
import { person, thinkPrinciples, type ThinkPrinciple } from "../data/content";

function ThinkCard({
  item,
  index,
  flipped,
  onToggle,
}: {
  item: ThinkPrinciple;
  index: number;
  flipped: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  const detailId = `${id}-detail`;

  return (
    <div
      className="think-card-slot reveal"
      data-reveal-delay={(0.06 + index * 0.05).toFixed(2)}
    >
      <button
        type="button"
        className={`think-card${flipped ? " is-flipped" : ""}`}
        aria-expanded={flipped}
        aria-controls={detailId}
        aria-label={`${item.code}. ${item.title}. ${flipped ? "Show summary" : "Show detail"}`}
        onClick={onToggle}
      >
        <span className="think-card__inner">
          <span className="think-card__face think-card__face--front" aria-hidden={flipped}>
            <span className="think-card__code">{item.code}</span>
            <h3 className="think-card__title">{item.title}</h3>
            <span className="think-card__body">{item.body}</span>
          </span>
          <span
            id={detailId}
            className="think-card__face think-card__face--back"
            aria-hidden={!flipped}
          >
            <span className="think-card__code">{item.code}</span>
            <span className="think-card__title">{item.title}</span>
            <span className="think-card__detail">{item.detail}</span>
          </span>
        </span>
      </button>
    </div>
  );
}

export function Think() {
  const [flippedKey, setFlippedKey] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback((key: string) => {
    setFlippedKey((prev) => (prev === key ? null : key));
  }, []);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!gridRef.current?.contains(event.target as Node)) setFlippedKey(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFlippedKey(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <section className="section" id="think" aria-labelledby="think-title">
      <div className="container">
        <p className="eyebrow reveal" data-reveal-delay="0">
          Chapter 02 — Think
        </p>
        <h2 id="think-title" className="section-title reveal reveal--lift" data-reveal-delay="0.1">
          How problems get solved
        </h2>
        <p className="section-lead reveal" data-reveal-delay="0.2">
          {person.brandStatement}
        </p>
        <p className="section-lead reveal" data-reveal-delay="0.3" style={{ marginTop: "1rem" }}>
          {person.shortBio}
        </p>
        <div className="think-grid" ref={gridRef}>
          {thinkPrinciples.map((item, index) => (
            <ThinkCard
              key={item.code}
              item={item}
              index={index}
              flipped={flippedKey === item.code}
              onToggle={() => toggle(item.code)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
