import { useEffect, useRef, useState, type CSSProperties } from "react";
import { person, preloaderFloats, preloaderTokens } from "../data/content";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

type Props = {
  onDone: () => void;
};

/**
 * Cinematic preloader (hard max / progress bar denominator).
 * Full FIRST_VISIT_MS on every normal visit — no sessionStorage skip.
 * Optional: `?skip=1` for a short boot (manual / QA). Reduced-motion stays brief.
 *
 * Phases (~2.5s total + fade pad):
 *  0–1.25s  name + core brand keywords
 *  1.25–2.5s denser skill + short edu cinema
 */
const FIRST_VISIT_MS = 2500;
const FINISH_FADE_PAD_MS = 140;
const SKIP_VISIT_MS = 420;
const REDUCED_MS = 120;

const TOKEN_START_MS = 90;
const TOKEN_STEP_MS = 160;
const NAME_AT_MS = 200;
const PHASE2_AT_MS = 1250;

function shouldSkipIntro(): boolean {
  try {
    return new URLSearchParams(window.location.search).get("skip") === "1";
  } catch {
    return false;
  }
}

export function Preloader({ onDone }: Props) {
  const reduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [activeBrand, setActiveBrand] = useState(-1);
  const [showName, setShowName] = useState(false);
  const [fieldOn, setFieldOn] = useState(false);
  const [phase2, setPhase2] = useState(false);
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState("Loading portfolio");
  const finished = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (finished.current) return;

    let cancelled = false;
    const startedAt = performance.now();
    const timers: number[] = [];
    let raf = 0;

    document.body.classList.add("is-locked");
    try {
      delete document.documentElement.dataset.preloaderElapsed;
      document.documentElement.dataset.preloaderStarted = String(startedAt);
    } catch {
      /* ignore */
    }
    const skipIntro = shouldSkipIntro();

    const clearWork = () => {
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      document.body.classList.remove("is-locked");
    };

    const finish = (minMs: number) => {
      if (cancelled || finished.current) return;
      const elapsed = performance.now() - startedAt;
      if (elapsed + 1 < minMs) {
        timers.push(
          window.setTimeout(() => finish(minMs), Math.ceil(minMs - elapsed) + 1),
        );
        return;
      }
      finished.current = true;
      setProgress(100);
      setStatus("Portfolio ready");
      setDone(true);
      document.body.classList.remove("is-locked");
      try {
        document.documentElement.dataset.preloaderElapsed = String(
          Math.round(performance.now() - startedAt),
        );
      } catch {
        /* ignore */
      }
      onDoneRef.current();
    };

    if (reduced) {
      setActiveBrand(preloaderTokens.length - 1);
      setShowName(true);
      setFieldOn(true);
      setPhase2(true);
      setProgress(100);
      setStatus("Portfolio ready");
      timers.push(window.setTimeout(() => finish(REDUCED_MS), REDUCED_MS));
      return () => {
        cancelled = true;
        clearWork();
      };
    }

    if (skipIntro) {
      setActiveBrand(preloaderTokens.length - 1);
      setShowName(true);
      setFieldOn(true);
      setPhase2(true);
      setStatus("Welcome");
      const tick = (now: number) => {
        if (cancelled) return;
        const p = Math.min(100, ((now - startedAt) / SKIP_VISIT_MS) * 100);
        setProgress(p);
        if (p < 100) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      timers.push(
        window.setTimeout(() => finish(SKIP_VISIT_MS), SKIP_VISIT_MS + 40),
      );
      return () => {
        cancelled = true;
        clearWork();
      };
    }

    setFieldOn(true);
    setStatus("Assembling systems");

    const tick = (now: number) => {
      if (cancelled) return;
      const p = Math.min(100, ((now - startedAt) / FIRST_VISIT_MS) * 100);
      setProgress(p);
      if (p < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    preloaderTokens.forEach((_, i) => {
      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          setActiveBrand(i);
          if (i === 0) setStatus("Data · networks · cloud");
          if (i === preloaderTokens.length - 1) setStatus("Operations under SLA");
        }, TOKEN_START_MS + i * TOKEN_STEP_MS),
      );
    });

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setShowName(true);
        setStatus(`Introducing ${person.name}`);
      }, NAME_AT_MS),
    );

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setPhase2(true);
        setStatus("Education · toolkit");
      }, PHASE2_AT_MS),
    );

    const targetMs = FIRST_VISIT_MS + FINISH_FADE_PAD_MS;
    timers.push(window.setTimeout(() => finish(targetMs), targetMs));

    return () => {
      cancelled = true;
      clearWork();
    };
  }, [reduced]);

  return (
    <div
      className={`preloader${done ? " is-done" : ""}${fieldOn ? " is-live" : ""}${phase2 ? " is-phase2" : ""}${reduced ? " is-reduced" : ""}`}
      aria-hidden={done}
      role="status"
      aria-live="polite"
      aria-busy={!done}
    >
      <div className="preloader__glow" aria-hidden="true" />
      <svg className="preloader__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="preloader__line" d="M14 20 L48 46" />
        <path className="preloader__line" d="M86 22 L52 46" />
        <path className="preloader__line preloader__line--late" d="M16 78 L48 54" />
        <path className="preloader__line preloader__line--late" d="M84 76 L52 54" />
      </svg>

      <div className="preloader__field" aria-hidden="true">
        {preloaderFloats.map((item) => {
          const isPhase2Item = item.phase >= 2;
          const isOn = fieldOn && (!isPhase2Item || phase2);
          return (
            <span
              key={item.id}
              className={`preloader__float preloader__float--${item.kind}${item.mobileHide ? " preloader__float--desktop" : ""}${isOn ? " is-on" : ""}`}
              data-phase={item.phase}
              style={
                {
                  ["--fx" as string]: `${item.x}%`,
                  ["--fy" as string]: `${item.y}%`,
                  ["--fdelay" as string]: `${item.delay}s`,
                  ["--fdrift" as string]: `${item.drift}s`,
                  ["--fdepth" as string]: String(item.depth),
                } as CSSProperties
              }
            >
              {item.label}
            </span>
          );
        })}
      </div>

      {/* True viewport-centered stack: brand + tokens + name only */}
      <div className="preloader__stage">
        <div className="preloader__inner">
          <div className="preloader__brand">Portfolio boot</div>
          <div className="preloader__tokens" aria-label="Capability fragments">
            {preloaderTokens.map((token, idx) => (
              <span
                key={token}
                className={`preloader__token${idx <= activeBrand ? " is-on" : ""}`}
              >
                {token}
              </span>
            ))}
          </div>
          <div className={`preloader__name${showName ? " is-on" : ""}`}>{person.name}</div>
          <span className="sr-only">{status}</span>
        </div>
      </div>

      {/* Cinematic meter: tabular counter + morphing glow-tip rail (bottom, clear of stack) */}
      <div
        className="preloader__meter"
        aria-label="Loading progress"
        style={{ ["--p" as string]: Math.min(1, progress / 100) } as CSSProperties}
      >
        <div className="preloader__meter-readout" aria-hidden="true">
          <span className="preloader__meter-pct">
            {String(Math.min(100, Math.round(progress))).padStart(3, "0")}
          </span>
          <span className="preloader__meter-unit">%</span>
        </div>
        <div className="preloader__meter-rail" aria-hidden="true">
          <span className="preloader__meter-ghost" />
          <span className="preloader__meter-track" />
          <span className="preloader__meter-fill" />
          <span className="preloader__meter-bloom" />
          <span className="preloader__meter-tip" />
        </div>
      </div>
    </div>
  );
}
