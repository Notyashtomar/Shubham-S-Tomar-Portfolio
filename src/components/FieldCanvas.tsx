import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hub: boolean;
  phase: number;
};

function prefersSaveData() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(nav.connection?.saveData);
}

/** Fixed full-viewport network field — atmospheric, no WebGL. */
export function FieldCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let nodes: Node[] = [];
    let w = 0;
    let h = 0;
    let pointer = { x: -9999, y: -9999, active: false };
    let running = true;
    const saveData = prefersSaveData();
    const simplify = reduced || saveData;
    const coarse =
      typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, simplify ? 1 : 1.75);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = w * h;
      const mobile = w < 720;
      const density = simplify ? 52000 : mobile ? 36000 : 24000;
      const maxNodes = simplify ? 36 : mobile ? 52 : 88;
      const minNodes = simplify ? 18 : mobile ? 26 : 40;
      const count = Math.min(maxNodes, Math.max(minNodes, Math.floor(area / density)));

      nodes = Array.from({ length: count }, (_, i) => {
        const hub = i % 7 === 0;
        const mid = i % 3 === 0 && !hub;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * (simplify ? 0.08 : 0.22),
          vy: (Math.random() - 0.5) * (simplify ? 0.08 : 0.22),
          r: hub ? 2.4 + Math.random() * 1.4 : mid ? 1.6 + Math.random() * 1.1 : 1 + Math.random() * 0.9,
          hub,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const drawGrid = (alpha: number) => {
      const step = w < 720 ? 56 : 64;
      ctx.save();
      ctx.strokeStyle = `rgba(18, 21, 26, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0.5; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0.5; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    const drawNodesStatic = () => {
      ctx.clearRect(0, 0, w, h);
      drawGrid(0.035);

      const linkDist = Math.min(150, w * 0.16);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist >= linkDist) continue;
          const t = 1 - dist / linkDist;
          const alpha = t * t * (a.hub || b.hub ? 0.22 : 0.14);
          ctx.strokeStyle = `rgba(196, 97, 42, ${alpha})`;
          ctx.lineWidth = a.hub || b.hub ? 1.1 : 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const n of nodes) {
        if (n.hub) {
          ctx.beginPath();
          ctx.fillStyle = "rgba(196, 97, 42, 0.12)";
          ctx.arc(n.x, n.y, n.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.fillStyle = "rgba(196, 97, 42, 0.72)";
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.fillStyle = "rgba(15, 110, 110, 0.5)";
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const draw = (now: number) => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      drawGrid(0.028);

      const linkDist = Math.min(168, w * 0.17);
      const pointerRadius = coarse ? 0 : 190;
      const pointerForce = coarse ? 0 : 0.00007;
      const t = now * 0.001;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const drift = 0.012;
        a.vx += Math.cos(t * 0.35 + a.phase) * drift * 0.02;
        a.vy += Math.sin(t * 0.28 + a.phase) * drift * 0.02;

        a.x += a.vx;
        a.y += a.vy;

        if (a.x < -8) a.x = w + 8;
        else if (a.x > w + 8) a.x = -8;
        if (a.y < -8) a.y = h + 8;
        else if (a.y > h + 8) a.y = -8;

        const speed = Math.hypot(a.vx, a.vy);
        const maxSpeed = a.hub ? 0.38 : 0.48;
        if (speed > maxSpeed) {
          a.vx = (a.vx / speed) * maxSpeed;
          a.vy = (a.vy / speed) * maxSpeed;
        }
        a.vx *= 0.995;
        a.vy *= 0.995;

        if (pointer.active && pointerRadius > 0) {
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          const reach = pointerRadius * pointerRadius;
          if (d2 < reach && d2 > 0.01) {
            const pull = (1 - d2 / reach) * pointerForce;
            a.vx += dx * -pull;
            a.vy += dy * -pull;
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const x = a.x - b.x;
          const y = a.y - b.y;
          const dist = Math.hypot(x, y);
          if (dist >= linkDist || dist === 0) continue;
          const falloff = 1 - dist / linkDist;
          const alpha = falloff * falloff * (a.hub || b.hub ? 0.26 : 0.16);
          ctx.strokeStyle = `rgba(196, 97, 42, ${alpha})`;
          ctx.lineWidth = a.hub || b.hub ? 1.15 : 0.75;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        if (a.hub) {
          const pulse = 0.85 + Math.sin(t * 1.4 + a.phase) * 0.15;
          ctx.beginPath();
          ctx.fillStyle = `rgba(196, 97, 42, ${0.1 * pulse})`;
          ctx.arc(a.x, a.y, a.r * 3.4 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.fillStyle = "rgba(196, 97, 42, 0.78)";
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.fillStyle = "rgba(15, 110, 110, 0.55)";
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (pointer.active && !coarse) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 120);
        g.addColorStop(0, "rgba(15, 110, 110, 0.07)");
        g.addColorStop(1, "rgba(15, 110, 110, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 120, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY, active: true };
    };
    const onLeave = () => {
      pointer = { x: -9999, y: -9999, active: false };
    };

    resize();
    window.addEventListener("resize", resize);
    if (!simplify && !coarse) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    if (simplify) {
      drawNodesStatic();
    } else {
      raf = requestAnimationFrame(draw);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return <canvas ref={ref} className="site-field" aria-hidden="true" />;
}
