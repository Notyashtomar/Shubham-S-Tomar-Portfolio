import { useEffect } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const FAILSAFE_MS = 900;

function markIn(el: HTMLElement) {
  const delayAttr = el.dataset.revealDelay;
  if (delayAttr != null && delayAttr !== "") {
    el.style.setProperty("--reveal-delay", `${delayAttr}s`);
  }
  el.classList.add("is-in");
}

export function useReveal(ready: boolean) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!ready) return;

    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));

    if (reduced) {
      document.documentElement.classList.add("has-reduced-motion");
      nodes.forEach(markIn);
      return;
    }

    document.documentElement.classList.remove("has-reduced-motion");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          markIn(entry.target as HTMLElement);
          io.unobserve(entry.target);
        });
      },
      // Softer margins so grid cards near section edges still trigger
      { threshold: 0.06, rootMargin: "40px 0px -4% 0px" },
    );

    nodes.forEach((n, index) => {
      if (!n.dataset.revealDelay) {
        const siblings = n.parentElement
          ? Array.from(n.parentElement.children).filter((c) => c.classList.contains("reveal"))
          : [];
        const localIndex = Math.max(0, siblings.indexOf(n));
        const fallback = (localIndex >= 0 ? localIndex : index % 6) * 0.1;
        n.style.setProperty("--reveal-delay", `${Math.min(fallback, 0.55).toFixed(2)}s`);
      }
      io.observe(n);
    });

    // Never leave content stuck at opacity: 0 (IO miss, HMR, edge cases)
    const failsafe = window.setTimeout(() => {
      nodes.forEach((n) => {
        if (!n.classList.contains("is-in")) markIn(n);
      });
    }, FAILSAFE_MS);

    return () => {
      io.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [ready, reduced]);
}
