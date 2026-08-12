import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

function parseMetric(value: string) {
  const match = value.match(/^([^0-9]*)([0-9][0-9,]*)(.*)$/);
  if (!match) {
    return { target: 0, prefix: "", suffix: value, commas: false, raw: value };
  }
  const [, prefix, num, suffix] = match;
  return {
    target: Number(num.replace(/,/g, "")),
    prefix,
    suffix,
    commas: num.includes(","),
    raw: value,
  };
}

function formatCount(n: number, commas: boolean) {
  const rounded = Math.round(n);
  return commas ? rounded.toLocaleString("en-US") : String(rounded);
}

export function useCountUp(value: string, active: boolean) {
  const reduced = usePrefersReducedMotion();
  const parsed = parseMetric(value);
  const [display, setDisplay] = useState(reduced || !active ? value : `${parsed.prefix}0${parsed.suffix}`);
  const started = useRef(false);

  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;

    if (reduced || !Number.isFinite(parsed.target) || parsed.target === 0) {
      setDisplay(value);
      return;
    }

    const duration = 1300;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = parsed.target * eased;
      setDisplay(`${parsed.prefix}${formatCount(current, parsed.commas)}${parsed.suffix}`);
      if (t < 1) frame = requestAnimationFrame(tick);
      else setDisplay(value);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, parsed.commas, parsed.prefix, parsed.suffix, parsed.target, reduced, value]);

  return display;
}
