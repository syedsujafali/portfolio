import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/hooks";

type Pulse = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
};

const COLORS = ["#34d399", "#2ec4b6", "#a78bfa", "#ff6b6b", "#f4a261"] as const;

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

/**
 * Interactive Architectural Bus & Data-Pulse Grid for Core Expertise:
 * - Grid lines and data pulses dynamically sync to the active card's color
 * - Auto-pauses off-screen via IntersectionObserver
 */
export function ExpertiseBackdrop({ activeColor = "#34d399" }: { activeColor?: string }) {
  const desktop = useMediaQuery("(min-width: 1024px)");
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(activeColor);

  useEffect(() => {
    colorRef.current = activeColor;
  }, [activeColor]);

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

    const rawMouse = { x: -9999, y: -9999, active: false };
    const smoothMouse = { x: -9999, y: -9999 };
    const pulses: Pulse[] = [];
    const cellSize = desktop ? 72 : 56;

    const spawnPulse = (x?: number, y?: number) => {
      const cols = Math.max(1, Math.floor(width / cellSize));
      const rows = Math.max(1, Math.floor(height / cellSize));
      const gx = x !== undefined ? Math.round(x / cellSize) * cellSize : Math.floor(Math.random() * cols) * cellSize;
      const gy = y !== undefined ? Math.round(y / cellSize) * cellSize : Math.floor(Math.random() * rows) * cellSize;
      const horizontal = Math.random() > 0.5;
      const dir = Math.random() > 0.5 ? 1 : -1;
      const speed = 150 + Math.random() * 140;
      const pulseColor = Math.random() > 0.35 ? colorRef.current : COLORS[Math.floor(Math.random() * COLORS.length)];
      pulses.push({
        x: gx,
        y: gy,
        vx: horizontal ? dir * speed : 0,
        vy: horizontal ? 0 : dir * speed,
        color: pulseColor,
        life: 1,
      });
    };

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
        for (let i = 0; i < 4; i++) {
          spawnPulse(x, y);
        }
      }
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
    for (let i = 0; i < 8; i++) spawnPulse();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let lastTime = performance.now();
    let spawnTimer = 0;
    const cursorRadius = desktop ? 220 : 160;

    const draw = (now: number) => {
      if (!isVisible && !reduced) return;

      const dt = Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (rawMouse.active) {
        const lerp = 1 - Math.pow(0.002, dt);
        smoothMouse.x += (rawMouse.x - smoothMouse.x) * lerp;
        smoothMouse.y += (rawMouse.y - smoothMouse.y) * lerp;
      }

      const activeHex = colorRef.current;
      const activeRgb = hexToRgb(activeHex);

      // Draw subtle architectural grid + intersection nodes near cursor synced to active card color
      ctx.lineWidth = 1;
      for (let x = 0; x <= width; x += cellSize) {
        const dist = rawMouse.active ? Math.abs(x - smoothMouse.x) : 9999;
        const boost = dist < cursorRadius ? (1 - dist / cursorRadius) * 0.16 : 0;
        ctx.strokeStyle = `rgba(${activeRgb}, ${0.055 + boost})`;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += cellSize) {
        const dist = rawMouse.active ? Math.abs(y - smoothMouse.y) : 9999;
        const boost = dist < cursorRadius ? (1 - dist / cursorRadius) * 0.16 : 0;
        ctx.strokeStyle = `rgba(${activeRgb}, ${0.05 + boost})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Spawn & advance travelling data pulses along the grid tracks
      if (!reduced) {
        spawnTimer += dt;
        if (spawnTimer > 0.35 && pulses.length < 18) {
          spawnTimer = 0;
          spawnPulse();
        }

        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt * 0.32;

          if (p.life <= 0 || p.x < -40 || p.x > width + 40 || p.y < -40 || p.y > height + 40) {
            pulses.splice(i, 1);
            continue;
          }

          ctx.globalAlpha = Math.min(0.85, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
          ctx.fill();

          // Short glowing tail
          ctx.globalAlpha = Math.min(0.4, p.life * 0.45);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.12, p.y - p.vy * 0.12);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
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
    };
  }, [desktop, reduced]);

  return (
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_15%,rgb(46_196_182/0.12),transparent_65%),radial-gradient(50%_50%_at_10%_85%,rgb(167_139_250/0.12),transparent_65%)]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full will-change-transform" />
    </div>
  );
}
