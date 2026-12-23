import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/hooks";

const LINE_COLORS = [
  "rgba(15, 118, 110, 0.14)", // Deep Teal
  "rgba(158, 61, 34, 0.12)", // Terracotta
  "rgba(55, 48, 163, 0.12)", // Indigo
  "rgba(180, 120, 48, 0.12)", // Warm Amber
] as const;

type Ripple = {
  x: number;
  y: number;
  r: number;
  strength: number;
};

/**
 * Full-bleed Interactive 3D Topographic Contour Terrain for the About section:
 * - Sculpted multi-color contour ribbons spanning the full section (distinct from Hero's isometric blocks)
 * - Moving the cursor smoothly lifts nearby terrain crests; clicking sends a radial wave across the contours
 * - Auto-pauses when scrolled off-screen via IntersectionObserver
 */
export function AboutBackdrop() {
  const desktop = useMediaQuery("(min-width: 1024px)");
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = false;

    const rawMouse = { x: -9999, y: -9999, active: false, down: false };
    const smoothMouse = { x: -9999, y: -9999 };
    const ripples: Ripple[] = [];

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= width && y >= 0 && y <= height) {
        if (!rawMouse.active) {
          smoothMouse.x = x;
          smoothMouse.y = y;
        }
        rawMouse.x = x;
        rawMouse.y = y;
        rawMouse.active = true;
      } else {
        rawMouse.active = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduced) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= width && y >= 0 && y <= height) {
        rawMouse.down = true;
        ripples.push({ x, y, r: 0, strength: 52 });
      }
    };

    const onPointerUp = () => {
      rawMouse.down = false;
    };

    const onPointerLeave = () => {
      rawMouse.active = false;
      rawMouse.down = false;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = isVisible;
        isVisible = entry.isIntersecting;
        if (!wasVisible && isVisible && !reduced) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(draw);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let time = 0;
    let lastTime = performance.now();
    const lines = desktop ? 14 : 10;
    const xStep = desktop ? 34 : 38;
    const cursorRadius = desktop ? 240 : 170;
    const cursorRadiusSq = cursorRadius * cursorRadius;

    const draw = (now: number) => {
      if (!isVisible && !reduced) return;

      const dt = Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      time += dt * 1.15;

      ctx.clearRect(0, 0, width, height);

      if (rawMouse.active) {
        const lerp = 1 - Math.pow(0.002, dt);
        smoothMouse.x += (rawMouse.x - smoothMouse.x) * lerp;
        smoothMouse.y += (rawMouse.y - smoothMouse.y) * lerp;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].r += 720 * dt;
        ripples[i].strength *= Math.pow(0.45, dt);
        if (ripples[i].strength < 1) {
          ripples.splice(i, 1);
        }
      }

      const rowSpacing = height / (lines + 1);
      ctx.lineJoin = "round";

      for (let row = 0; row < lines; row++) {
        const baseY = (row + 1) * rowSpacing;
        const colorIdx = row % LINE_COLORS.length;
        const nearCursorY = rawMouse.active && !reduced && Math.abs(baseY - smoothMouse.y) < cursorRadius;

        ctx.beginPath();

        for (let x = 0; x <= width + xStep; x += xStep) {
          const wave =
            Math.sin(x * 0.0045 + time + row * 0.35) * 18 +
            Math.cos(x * 0.0022 - time * 0.7 + row * 0.2) * 12;

          let lift = 0;

          if (nearCursorY) {
            const dx = x - smoothMouse.x;
            const dy = baseY - smoothMouse.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < cursorRadiusSq) {
              const falloff = 1 - Math.sqrt(distSq) / cursorRadius;
              lift -= falloff * falloff * (rawMouse.down ? 52 : 34);
            }
          }

          for (let r = 0; r < ripples.length; r++) {
            const rip = ripples[r];
            const dy = baseY - rip.y;
            if (Math.abs(dy) > rip.r + 155) continue;
            const dx = x - rip.x;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const band = Math.abs(dist - rip.r);
            if (band < 155) {
              lift -= (1 - band / 155) * rip.strength;
            }
          }

          const y = baseY + wave + lift;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = LINE_COLORS[colorIdx];
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      if (!reduced && isVisible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (reduced) {
      draw(performance.now());
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [desktop, reduced]);

  return (
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full will-change-transform" />
    </div>
  );
}
