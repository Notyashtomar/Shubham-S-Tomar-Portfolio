import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

type Props = {
  ready: boolean;
  /** Notifies Hero so the scroll cue can accelerate / fade with the sequence. */
  onCinemaChange?: (active: boolean) => void;
};

/**
 * First-scroll cinema — once per page load (in-memory flag).
 * sessionStorage would suppress the sequence on refresh; page-load feels better
 * for a portfolio landing where the hero → Think beat should stay demoable.
 */
const DESKTOP_MS = 1200;
const MOBILE_MS = 900;
const SCROLL_THRESHOLD_PX = 48;
const TOUCH_DELTA_PX = 28;

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    target.isContentEditable ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  );
}

export function FirstScrollCinema({ ready, onCinemaChange }: Props) {
  const reduced = usePrefersReducedMotion();
  const consumedRef = useRef(false);
  const runningRef = useRef(false);
  const onCinemaChangeRef = useRef(onCinemaChange);
  const [active, setActive] = useState(false);

  useEffect(() => {
    onCinemaChangeRef.current = onCinemaChange;
  }, [onCinemaChange]);

  useEffect(() => {
    if (!ready || reduced || consumedRef.current) return;

    let raf = 0;
    let unlockTimer = 0;
    let touchStartY: number | null = null;

    const finish = () => {
      if (!runningRef.current) return;
      runningRef.current = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(unlockTimer);
      document.body.classList.remove("is-locked");
      document.documentElement.classList.remove("is-first-scroll-cinema");
      setActive(false);
      onCinemaChangeRef.current?.(false);
    };

    const run = () => {
      if (consumedRef.current || runningRef.current) return;
      consumedRef.current = true;
      runningRef.current = true;

      const mobile = window.matchMedia("(max-width: 720px)").matches;
      const duration = mobile ? MOBILE_MS : DESKTOP_MS;
      const think = document.getElementById("think");
      const navOffset = 72;
      const startY = window.scrollY;
      const endY = think
        ? Math.max(
            0,
            think.getBoundingClientRect().top + window.scrollY - navOffset,
          )
        : startY + window.innerHeight * 0.85;

      document.body.classList.add("is-locked");
      document.documentElement.classList.add("is-first-scroll-cinema");
      setActive(true);
      onCinemaChangeRef.current?.(true);

      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        window.scrollTo(0, startY + (endY - startY) * easeOutCubic(p));
        if (p < 1) {
          raf = requestAnimationFrame(step);
          return;
        }
        window.clearTimeout(unlockTimer);
        finish();
      };
      raf = requestAnimationFrame(step);

      // Always unlock — never trap the user if rAF stalls.
      unlockTimer = window.setTimeout(finish, duration + 180);
    };

    const onWheel = (event: WheelEvent) => {
      if (consumedRef.current || runningRef.current) return;
      if (event.deltaY <= 0) return;
      event.preventDefault();
      run();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (consumedRef.current || runningRef.current) return;
      if (isEditableTarget(event.target)) return;
      const keys = ["ArrowDown", "PageDown", " ", "Spacebar", "End"];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      run();
    };

    const onTouchStart = (event: TouchEvent) => {
      if (consumedRef.current || runningRef.current) return;
      touchStartY = event.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (consumedRef.current || runningRef.current) return;
      if (touchStartY == null) return;
      const y = event.touches[0]?.clientY;
      if (y == null) return;
      if (touchStartY - y < TOUCH_DELTA_PX) return;
      event.preventDefault();
      touchStartY = null;
      run();
    };

    const onScroll = () => {
      if (consumedRef.current || runningRef.current) return;
      if (window.scrollY < SCROLL_THRESHOLD_PX) return;
      run();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(unlockTimer);
      document.body.classList.remove("is-locked");
      document.documentElement.classList.remove("is-first-scroll-cinema");
    };
  }, [ready, reduced]);

  if (!active) return null;

  return (
    <div className="first-scroll-cinema" aria-hidden="true">
      <div className="first-scroll-cinema__mist" />
      <div className="first-scroll-cinema__stage">
        <span className="first-scroll-cinema__num">02</span>
        <span className="first-scroll-cinema__rule" />
        <span className="first-scroll-cinema__title">Think</span>
      </div>
    </div>
  );
}
