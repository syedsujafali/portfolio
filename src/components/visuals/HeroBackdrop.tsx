import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/hooks";

const PALETTE = [
  [46, 196, 182], // Teal #2ec4b6
  [167, 139, 250], // Violet #a78bfa
  [255, 107, 107], // Coral #ff6b6b
  [244, 162, 97], // Gold #f4a261
  [52, 211, 153], // Emerald #34d399
] as const;

const COLOR_STEPS = 72;
const TOP_COLORS: string[] = [];
const RIM_COLORS: string[] = [];
const LEFT_COLORS: string[] = [];
const RIGHT_COLORS: string[] = [];

for (let i = 0; i < COLOR_STEPS; i++) {
  const phase = (i / COLOR_STEPS) * PALETTE.length;
  const idxA = Math.floor(phase) % PALETTE.length;
  const idxB = (idxA + 1) % PALETTE.length;
  const t = phase - Math.floor(phase);
  const r = Math.round(PALETTE[idxA][0] + (PALETTE[idxB][0] - PALETTE[idxA][0]) * t);
  const g = Math.round(PALETTE[idxA][1] + (PALETTE[idxB][1] - PALETTE[idxA][1]) * t);
  const b = Math.round(PALETTE[idxA][2] + (PALETTE[idxB][2] - PALETTE[idxA][2]) * t);
  TOP_COLORS.push(`rgb(${r},${g},${b})`);
  RIM_COLORS.push(`rgb(${Math.min(255, r + 65)},${Math.min(255, g + 65)},${Math.min(255, b + 65)})`);
  LEFT_COLORS.push(`rgb(${Math.max(0, r - 30)},${Math.max(0, g - 30)},${Math.max(0, b - 30)})`);
  RIGHT_COLORS.push(`rgb(${Math.max(0, r - 65)},${Math.max(0, g - 65)},${Math.max(0, b - 65)})`);
}

type Cell = {
  gx: number;
  gy: number;
  sx: number;
  sy: number;
  height: number;
  velocity: number;
  phaseOffset: number;
};

type Wave = {
  x: number;
  y: number;
  radius: number;
  strength: number;
};

/**
 * Precision-cut 3D Isometric Glass-Prism Field:
 * - Specular rim-lit 3D prisms with multi-color harmonic waves
 * - Subtle camera parallax that shifts with pointer movement
 * - Magnetic cursor extrusion + physical click shockwaves
 * - Delta-time normalized 60/120fps loop with IntersectionObserver auto-pause
 */
export function HeroBackdrop({ ready }: { ready: boolean }) {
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
    let isVisible = true;
    let cells: Cell[] = [];
    const waves: Wave[] = [];

    const rawMouse = { x: -9999, y: -9999, active: false, down: false };
    const smoothMouse = { x: -9999, y: -9999 };
    const cam = { x: 0, y: 0, tx: 0, ty: 0 };

    const tileW = desktop ? 104 : 78;
    const tileH = tileW * 0.5;
    const hw = tileW * 0.435;
    const hh = tileH * 0.435;

    const initGrid = () => {
      cells = [];
      const cols = Math.ceil(width / tileW) + 4;
      const rows = Math.ceil(height / (tileH * 0.68)) + 6;

      for (let gy = -3; gy < rows; gy++) {
        const offsetX = (gy & 1) * (tileW * 0.5);
        const sy = gy * (tileH * 0.68);
        for (let gx = -3; gx < cols; gx++) {
          cells.push({
            gx,
            gy,
            sx: gx * tileW + offsetX,
            sy,
            height: 6,
            velocity: 0,
            phaseOffset: gx * 0.1 + gy * 0.065,
          });
        }
      }
    };

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      initGrid();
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
        cam.tx = (x / width - 0.5) * -18;
        cam.ty = (y / height - 0.5) * -12;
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
        waves.push({ x, y, radius: 0, strength: 74 });
      }
    };

    const onPointerUp = () => {
      rawMouse.down = false;
    };

    const onPointerLeave = () => {
      rawMouse.active = false;
      rawMouse.down = false;
      cam.tx = 0;
      cam.ty = 0;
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
      { threshold: 0.15 },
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
    const cursorRadius = desktop ? 260 : 185;
    const cursorRadiusSq = cursorRadius * cursorRadius;

    // Pre-render the cursor radial glow once onto an offscreen canvas (zero per-frame gradient allocations)
    const glowSize = Math.ceil(cursorRadius * 2.1);
    const glowHalf = glowSize * 0.5;
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowSize;
    glowCanvas.height = glowSize;
    const gCtx = glowCanvas.getContext("2d");
    if (gCtx) {
      const grad = gCtx.createRadialGradient(glowHalf, glowHalf, 0, glowHalf, glowHalf, glowHalf);
      grad.addColorStop(0, "rgba(46, 196, 182, 0.10)");
      grad.addColorStop(0.45, "rgba(167, 139, 250, 0.055)");
      grad.addColorStop(0.8, "rgba(255, 107, 107, 0.02)");
      grad.addColorStop(1, "rgba(255, 107, 107, 0)");
      gCtx.fillStyle = grad;
      gCtx.fillRect(0, 0, glowSize, glowSize);
    }

    const draw = (now: number) => {
      if (!isVisible && !reduced) return;

      const dt = Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      const dtScale = dt * 60;
      time += dt * 1.3;

      ctx.clearRect(0, 0, width, height);

      // Smooth camera parallax + cached cursor glow
      const camLerp = 1 - Math.pow(0.005, dt);
      cam.x += (cam.tx - cam.x) * camLerp;
      cam.y += (cam.ty - cam.y) * camLerp;

      if (rawMouse.active) {
        const lerpFactor = 1 - Math.pow(0.001, dt);
        smoothMouse.x += (rawMouse.x - smoothMouse.x) * lerpFactor;
        smoothMouse.y += (rawMouse.y - smoothMouse.y) * lerpFactor;
        ctx.drawImage(glowCanvas, smoothMouse.x - glowHalf, smoothMouse.y - glowHalf);
      }

      for (let i = waves.length - 1; i >= 0; i--) {
        waves[i].radius += 540 * dt;
        waves[i].strength *= Math.pow(0.15, dt);
        if (waves[i].strength < 1.5) {
          waves.splice(i, 1);
        }
      }

      const stiffness = 0.135 * dtScale;
      const damping = Math.pow(0.79, dtScale);

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const ambient = reduced
          ? 7
          : Math.sin(cell.gx * 0.42 + time) * 8.5 + Math.cos(cell.gy * 0.34 - time * 0.85) * 8.5 + 11;

        let boost = 0;
        let energyBoost = 0;

        if (rawMouse.active && !reduced) {
          const dx = cell.sx + cam.x - smoothMouse.x;
          const dy = cell.sy + cam.y - smoothMouse.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < cursorRadiusSq) {
            const falloff = 1 - Math.sqrt(distSq) / cursorRadius;
            const eased = falloff * falloff;
            boost += eased * (rawMouse.down ? 82 : 58);
            energyBoost = eased;
          }
        }

        for (let w = 0; w < waves.length; w++) {
          const wave = waves[w];
          const dx = cell.sx + cam.x - wave.x;
          const dy = cell.sy + cam.y - wave.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const ringDist = Math.abs(dist - wave.radius);
          if (ringDist < 90) {
            const factor = (1 - ringDist / 90) * wave.strength;
            boost += factor;
            if (factor / 70 > energyBoost) energyBoost = factor / 70;
          }
        }

        const target = Math.max(0, ambient + boost);
        cell.velocity = (cell.velocity + (target - cell.height) * stiffness) * damping;
        cell.height += cell.velocity;

        const h = cell.height;
        const cx = cell.sx + cam.x;
        const cy = cell.sy + cam.y;
        const topY = cy - h;

        const colorPhase = (((time * 0.15 + cell.phaseOffset) % 1) + 1) % 1;
        const colorIdx = Math.floor(colorPhase * COLOR_STEPS) % COLOR_STEPS;
        const energy = Math.min(1, h / 66 + energyBoost * 0.42);

        // Top prism face
        ctx.beginPath();
        ctx.moveTo(cx, topY - hh);
        ctx.lineTo(cx + hw, topY);
        ctx.lineTo(cx, topY + hh);
        ctx.lineTo(cx - hw, topY);
        ctx.closePath();

        ctx.globalAlpha = 0.04 + energy * 0.34;
        ctx.fillStyle = TOP_COLORS[colorIdx];
        ctx.fill();

        ctx.globalAlpha = 0.08 + energy * 0.52;
        ctx.strokeStyle = energy > 0.4 ? RIM_COLORS[colorIdx] : TOP_COLORS[colorIdx];
        ctx.lineWidth = energy > 0.4 ? 1.25 : 0.6;
        ctx.stroke();

        // 3D extruded prism faces (only when noticeably extruded)
        if (h > 5.5) {
          ctx.globalAlpha = 0.035 + energy * 0.24;
          ctx.fillStyle = LEFT_COLORS[colorIdx];
          ctx.beginPath();
          ctx.moveTo(cx - hw, topY);
          ctx.lineTo(cx, topY + hh);
          ctx.lineTo(cx, cy + hh);
          ctx.lineTo(cx - hw, cy);
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = 0.025 + energy * 0.18;
          ctx.fillStyle = RIGHT_COLORS[colorIdx];
          ctx.beginPath();
          ctx.moveTo(cx + hw, topY);
          ctx.lineTo(cx, topY + hh);
          ctx.lineTo(cx, cy + hh);
          ctx.lineTo(cx + hw, cy);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      if (!reduced && isVisible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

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
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={ready ? { opacity: 1 } : undefined}
      transition={{ duration: 1.4, ease: "easeOut" }}
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Rich multi-color atmospheric base */}
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_80%_10%,rgb(46_196_182/0.22),transparent_68%),radial-gradient(55%_50%_at_15%_20%,rgb(167_139_250/0.18),transparent_65%),radial-gradient(50%_45%_at_50%_95%,rgb(255_107_107/0.14),transparent_70%)]" />

      {/* Interactive 3D isometric glass-prism canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full will-change-transform" />

      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-midnight to-transparent" />
    </motion.div>
  );
}
