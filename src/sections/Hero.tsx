import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { heroMeta, person } from "../data/content";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { prefersCoarsePointer } from "../lib/pointer";

type Props = {
  ready?: boolean;
  /** First-scroll cinema is playing — accelerate rail tick / fade label. */
  cinemaActive?: boolean;
};

const NAME_PARTS = [
  { text: person.firstName, accent: false },
  { text: "Singh", accent: true },
  { text: "Tomar", accent: false },
] as const;

function splitLetters(word: string) {
  return Array.from(word);
}

export function Hero({ ready = false, cinemaActive = false }: Props) {
  const reduced = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const cinemaActiveRef = useRef(cinemaActive);
  const rafRef = useRef(0);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const [live, setLive] = useState(false);
  const [scrollDriven, setScrollDriven] = useState(false);

  const scrollClass = [
    "hero__scroll",
    ready ? "is-on" : "",
    cinemaActive ? "is-cinema" : "",
    scrollDriven ? "is-scroll-driven" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const tick = useCallback(() => {
    const cur = currentRef.current;
    const tgt = targetRef.current;
    cur.x += (tgt.x - cur.x) * 0.12;
    cur.y += (tgt.y - cur.y) * 0.12;
    const el = stageRef.current;
    if (el) {
      el.style.setProperty("--hx", cur.x.toFixed(4));
      el.style.setProperty("--hy", cur.y.toFixed(4));
    }
    if (Math.abs(tgt.x - cur.x) > 0.001 || Math.abs(tgt.y - cur.y) > 0.001) {
      rafRef.current = requestAnimationFrame(tick);
      return;
    }
    rafRef.current = 0;
  }, []);

  const armTick = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    cinemaActiveRef.current = cinemaActive;
  }, [cinemaActive]);

  useEffect(() => {
    if (reduced || prefersCoarsePointer()) return;
    setLive(true);
    return () => cancelAnimationFrame(rafRef.current);
  }, [reduced]);

  /**
   * Scroll-linked cinematic cue: chapter progress drives the copper tick;
   * scroll velocity nudges cue + tick with lerped follow-through.
   * Pauses during first-scroll cinema; respects reduced motion & ≤900px hide.
   */
  useEffect(() => {
    if (!ready || reduced) return;

    const cue = scrollCueRef.current;
    if (!cue) return;

    const desktopMq = window.matchMedia("(min-width: 901px)");
    if (!desktopMq.matches) return;

    const narrowMq = window.matchMedia("(max-width: 1100px)");
    const RAIL_PX = 29.6; // ~1.85rem travel band
    const LERP = 0.1;
    const VEL_SMOOTH = 0.22;
    const SETTLE = 0.04;

    let raf = 0;
    let introTimer = 0;
    let driven = false;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let velocity = 0; // px / ms
    let cueY = 0;
    let tickY = RAIL_PX * 0.12;
    let fade = 1;
    let targetCueY = 0;
    let targetTickY = tickY;
    let targetFade = 1;

    const nudgeMax = () => (narrowMq.matches ? 7 : 14);
    const velGain = () => (narrowMq.matches ? 55 : 110);

    const enableDriven = () => {
      if (driven) return;
      driven = true;
      setScrollDriven(true);
    };

    const pageProgress = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      return Math.min(1, Math.max(0, window.scrollY / max));
    };

    const heroFade = () => {
      const hero = document.getElementById("identity");
      if (!hero) return 1;
      const rect = hero.getBoundingClientRect();
      const viewH = window.innerHeight;
      const visible = Math.min(rect.bottom, viewH) - Math.max(rect.top, 0);
      if (visible <= 0) return 0;
      const ratio = visible / Math.min(rect.height, viewH);
      // Soft exit as the hero leaves — still readable near the fold.
      return Math.max(0, Math.min(1, (ratio - 0.12) / 0.55));
    };

    const sampleTargets = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.max(8, Math.min(48, now - lastT));
      const instant = (y - lastY) / dt;
      velocity += (instant - velocity) * VEL_SMOOTH;
      lastY = y;
      lastT = now;

      if (cinemaActiveRef.current) return;

      const progress = pageProgress();
      const velNorm = Math.max(-1, Math.min(1, velocity * 14));
      // Progress playhead + subtle velocity lead for cinematic inertia.
      const tickT = Math.max(
        0,
        Math.min(1, progress * 0.88 + 0.08 + velNorm * 0.1),
      );
      targetTickY = tickT * RAIL_PX;
      targetCueY = Math.max(
        -nudgeMax(),
        Math.min(nudgeMax(), velocity * velGain()),
      );
      targetFade = heroFade();
    };

    const frame = () => {
      raf = 0;
      if (cinemaActiveRef.current) {
        // Let cinema CSS own the cue; keep sampler warm for resume.
        sampleTargets();
        cueY += (0 - cueY) * LERP;
        fade += (0 - fade) * LERP;
        cue.style.setProperty("--cue-y", `${cueY.toFixed(2)}px`);
        cue.style.setProperty("--cue-fade", fade.toFixed(3));
        if (Math.abs(cueY) > SETTLE || fade > SETTLE) {
          raf = requestAnimationFrame(frame);
        }
        return;
      }

      sampleTargets();
      // Ease cue nudge home when scrolling stops (premium settle, not sticky).
      targetCueY *= 0.88;

      cueY += (targetCueY - cueY) * LERP;
      tickY += (targetTickY - tickY) * LERP;
      fade += (targetFade - fade) * LERP;

      cue.style.setProperty("--cue-y", `${cueY.toFixed(2)}px`);
      cue.style.setProperty("--tick-y", `${tickY.toFixed(2)}px`);
      cue.style.setProperty("--cue-fade", fade.toFixed(3));

      const busy =
        Math.abs(targetCueY - cueY) > SETTLE ||
        Math.abs(targetTickY - tickY) > SETTLE ||
        Math.abs(targetFade - fade) > 0.01 ||
        Math.abs(velocity) > 0.002 ||
        Math.abs(targetCueY) > SETTLE;

      if (busy) raf = requestAnimationFrame(frame);
    };

    const arm = () => {
      if (!desktopMq.matches) return;
      enableDriven();
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onScroll = () => arm();

    const onMq = () => {
      if (!desktopMq.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        cue.style.removeProperty("--cue-y");
        cue.style.removeProperty("--tick-y");
        cue.style.removeProperty("--cue-fade");
        driven = false;
        setScrollDriven(false);
        return;
      }
      arm();
    };

    // Keep intro line/tick/text entrance; then hand off to scroll cinema.
    introTimer = window.setTimeout(arm, 2100);
    window.addEventListener("scroll", onScroll, { passive: true });
    desktopMq.addEventListener("change", onMq);

    return () => {
      window.clearTimeout(introTimer);
      window.removeEventListener("scroll", onScroll);
      desktopMq.removeEventListener("change", onMq);
      cancelAnimationFrame(raf);
      setScrollDriven(false);
      cue.style.removeProperty("--cue-y");
      cue.style.removeProperty("--tick-y");
      cue.style.removeProperty("--cue-fade");
    };
  }, [ready, reduced]);

  const onStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!live || cinemaActive) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current = {
      x: Math.max(-1, Math.min(1, x)),
      y: Math.max(-1, Math.min(1, y)),
    };
    armTick();
  };

  const onStagePointerLeave = () => {
    if (!live) return;
    targetRef.current = { x: 0, y: 0 };
    armTick();
  };

  const onLocalPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!live || cinemaActive) return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const mx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const my = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    el.style.setProperty("--mx", String(Math.max(-1, Math.min(1, mx))));
    el.style.setProperty("--my", String(Math.max(-1, Math.min(1, my))));
  };

  const onLocalPointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--mx", "0");
    event.currentTarget.style.setProperty("--my", "0");
  };

  return (
    <section
      className={`hero section${cinemaActive ? " is-cinema-exit" : ""}`}
      id="identity"
      aria-label="Identity"
    >
      <div className="hero__veil" />
      <div className="container hero__content">
        <div
          ref={stageRef}
          className={`hero__stage${live ? " is-live" : ""}`}
          onPointerMove={onStagePointerMove}
          onPointerLeave={onStagePointerLeave}
        >
          <p
            className="eyebrow hero__eyebrow reveal"
            data-reveal-delay="0"
            tabIndex={0}
            onPointerMove={onLocalPointerMove}
            onPointerLeave={onLocalPointerLeave}
          >
            Tech Analyst · New Delhi
          </p>
          <h1
            className="hero__name reveal reveal--lift"
            data-reveal-delay="0.1"
            tabIndex={0}
            aria-label={`${person.firstName} Singh Tomar`}
          >
            <span className="hero__name-visual" aria-hidden="true">
              {NAME_PARTS.map((part) => (
                <span
                  key={part.text}
                  className={`hero__name-word${part.accent ? " hero__name-word--accent" : ""}`}
                  data-word={part.text.toLowerCase()}
                  onPointerMove={onLocalPointerMove}
                  onPointerLeave={onLocalPointerLeave}
                >
                  {splitLetters(part.text).map((letter, index) => (
                    <span
                      key={`${part.text}-${index}`}
                      className="hero__name-letter"
                      style={{ "--li": index } as CSSProperties}
                    >
                      {letter}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </h1>
          <p className="hero__tag reveal" data-reveal-delay="0.22">
            {person.brandPhrases.map((phrase, index) => (
              <span
                key={phrase}
                className="hero__tag-phrase"
                style={{ "--phrase-i": index } as CSSProperties}
                tabIndex={0}
                onPointerMove={onLocalPointerMove}
                onPointerLeave={onLocalPointerLeave}
              >
                {/* Tilt lives on this layer (pointer-events: none) so the hitbox stays put. */}
                <span className="hero__tag-phrase-motion">
                  <span className="hero__tag-phrase-lift">
                    <span className="hero__tag-phrase-text">{phrase}</span>
                  </span>
                </span>
              </span>
            ))}
          </p>
        </div>
        <div className="hero__actions reveal" data-reveal-delay="0.34">
          <a className="btn btn--accent" href="#systems">
            View systems
          </a>
          <a className="btn btn--ghost" href={person.resumeHref} download>
            Download resume
          </a>
        </div>
        <div className="hero__meta-block reveal" data-reveal-delay="0.46">
          <div className="hero__meta" role="list">
            {heroMeta.map((item, index) => (
              <span
                key={item.id}
                className={`hero__meta-item hero__meta-item--${item.tone}`}
                role="listitem"
                style={{ "--meta-i": index } as CSSProperties}
              >
                <span className="hero__meta-item-label">{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div ref={scrollCueRef} className={scrollClass} aria-hidden="true">
        <span className="hero__scroll-rail">
          <span className="hero__scroll-line" />
          <span className="hero__scroll-tick" />
        </span>
        <span className="hero__scroll-text">Scroll the chapters</span>
      </div>
    </section>
  );
}
