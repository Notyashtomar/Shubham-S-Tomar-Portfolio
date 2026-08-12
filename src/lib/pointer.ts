/** True when no pointing device can hover (touch-only). Hybrid mouse+touch → false. */
export function prefersCoarsePointer() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: none) and (any-hover: none)").matches;
}
