import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { siWipro } from "simple-icons";
import { EASE } from "@/components/animations/easing";
import { scrollToSection } from "@/lib/hooks";
import { cn } from "@/lib/utils";

type OrbitNode = {
  id: string;
  name: string;
  role: string;
  period: string;
  targetId: string;
  rimColor: string;
  ringColor: string;
  textColor: string;
  glowColor: string;
  mark: ReactNode;
};

const nodes: OrbitNode[] = [
  {
    id: "wipro",
    name: "Wipro",
    role: "Software Engineer",
    period: "2022 – Present",
    targetId: "role-wipro",
    rimColor: `#${siWipro.hex}`,
    ringColor: "border-[#341C53]/50",
    textColor: "text-[#341C53]",
    glowColor: "rgba(52, 28, 83, 0.28)",
    mark: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-14 fill-current" role="img">
        <title>Wipro</title>
        <path d={siWipro.path} />
      </svg>
    ),
  },
  {
    id: "birlasoft",
    name: "Birlasoft",
    role: "Lead Database Administrator",
    period: "2021 – 2023",
    targetId: "role-birlasoft",
    rimColor: "#C8102E",
    ringColor: "border-[#C8102E]/50",
    textColor: "text-[#C8102E]",
    glowColor: "rgba(200, 16, 46, 0.26)",
    mark: <span className="font-serif text-xl font-semibold tracking-tight">birlasoft</span>,
  },
  {
    id: "formidium",
    name: "Formidium",
    role: "DBA Team Lead",
    period: "2021 – 2022",
    targetId: "role-formidium",
    rimColor: "#0A4D8C",
    ringColor: "border-[#0A4D8C]/50",
    textColor: "text-[#0A4D8C]",
    glowColor: "rgba(10, 77, 140, 0.26)",
    mark: <span className="font-mono text-[13px] font-bold uppercase tracking-[0.04em]">Formidium</span>,
  },
  {
    id: "gaman",
    name: "GAMAN Software Solutions",
    role: "Database Administrator",
    period: "2015 – 2021",
    targetId: "role-gaman",
    rimColor: "#1E3A8A",
    ringColor: "border-[#1E3A8A]/50",
    textColor: "text-[#1E3A8A]",
    glowColor: "rgba(30, 58, 138, 0.26)",
    mark: <span className="font-serif text-lg font-bold uppercase tracking-wider">GAMAN</span>,
  },
];

// 2px-stepped symmetric rim slices (-4px to +4px), with front/back faces at ±5.5px
const RIM_DEPTHS = [-4, -2, 0, 2, 4] as const;

/**
 * Interactive 3D Company Coins:
 * - Smoothly auto-rotates 360° with zero edge-on blink
 * - Hovering smoothly faces the coin toward you with cursor tilt
 * - Hold & drag lets you freely spin the 3D coin 360° in any direction; quick click jumps to role
 */
export function FloatingCompanies3D() {
  const reduced = useReducedMotion();

  return (
    <div className="relative mx-auto mt-14 max-w-4xl">
      <ul className="relative grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-6">
        {nodes.map((node, index) => (
          <li key={node.id} className="flex flex-col items-center">
            <Coin3D node={node} index={index} reduced={!!reduced} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Coin3D({ node, index, reduced }: { node: OrbitNode; index: number; reduced: boolean }) {
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const rawRotY = useMotionValue(index * 45);
  const rawRotX = useMotionValue(10);
  const rotY = useSpring(rawRotY, { stiffness: 180, damping: 24, mass: 0.5 });
  const rotX = useSpring(rawRotX, { stiffness: 180, damping: 24, mass: 0.5 });

  const stateRef = useRef({
    hovered: false,
    dragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
    angleY: index * 45,
  });

  useEffect(() => {
    if (reduced) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!stateRef.current.hovered && !stateRef.current.dragging) {
        stateRef.current.angleY += 40 * dt;
        rawRotY.set(stateRef.current.angleY);
        rawRotX.set(10);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [rawRotX, rawRotY, reduced]);

  const handlePointerEnter = () => {
    stateRef.current.hovered = true;
    setHovered(true);
    if (!stateRef.current.dragging) {
      // Smoothly snap to nearest front-facing 360° multiple so the logo is readable on hover
      const nearestFront = Math.round(stateRef.current.angleY / 360) * 360;
      stateRef.current.angleY = nearestFront;
      rawRotY.set(nearestFront);
      rawRotX.set(0);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    stateRef.current.dragging = true;
    stateRef.current.startX = e.clientX;
    stateRef.current.startY = e.clientY;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    stateRef.current.dragDist = 0;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduced) return;
    if (stateRef.current.dragging) {
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.dragDist += Math.hypot(dx, dy);
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;

      stateRef.current.angleY += dx * 1.1;
      rawRotY.set(stateRef.current.angleY);
      rawRotX.set(Math.max(-45, Math.min(45, rawRotX.get() - dy * 0.8)));
    } else if (stateRef.current.hovered) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rawRotY.set(stateRef.current.angleY + nx * 28);
      rawRotX.set(-ny * 24);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!stateRef.current.dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    const wasClick = stateRef.current.dragDist < 6;
    stateRef.current.dragging = false;
    setDragging(false);

    if (wasClick) {
      scrollToSection(node.targetId);
    }
  };

  const handlePointerLeave = () => {
    stateRef.current.hovered = false;
    setHovered(false);
    if (!stateRef.current.dragging) {
      rawRotX.set(10);
    }
  };

  return (
    <div className="flex flex-col items-center text-center [perspective:900px]">
      <div className="relative flex size-32 items-center justify-center [transform-style:preserve-3d]">
        {/* 3D Tilted Gyroscopic Orbital Ring */}
        <motion.span
          aria-hidden="true"
          style={{ rotateX: 68, rotateY: index % 2 === 0 ? 18 : -18 }}
          animate={reduced ? undefined : { rotateZ: 360 }}
          transition={{ duration: hovered ? 5 : 14, repeat: Infinity, ease: "linear" }}
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full border-2 border-dashed transition-colors duration-300",
            hovered ? node.ringColor : "border-midnight/20",
          )}
        />

        {/* Ground Shadow Ellipse */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 h-3 w-20 rounded-full bg-midnight/15 blur-[4px]"
        />

        <motion.button
          type="button"
          title="Drag to rotate 360° · Click to view role"
          onPointerEnter={handlePointerEnter}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          whileHover={reduced ? undefined : { scale: 1.1 }}
          style={
            reduced
              ? undefined
              : {
                  rotateX: rotX,
                  rotateY: rotY,
                  transformStyle: "preserve-3d",
                }
          }
          className={cn(
            "relative flex size-24 select-none items-center justify-center rounded-full touch-none will-change-transform [transform-style:preserve-3d] focus-visible:outline-none",
            dragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          {/* Solid 1px-stepped 3D Coin Rim */}
          {RIM_DEPTHS.map((z) => (
            <span
              key={z}
              aria-hidden="true"
              style={{
                transform: `translateZ(${z}px)`,
                backgroundColor: node.rimColor,
              }}
              className="absolute inset-0 rounded-full"
            />
          ))}

          {/* Back 3D Face */}
          <span
            aria-hidden="true"
            style={{
              transform: "rotateY(180deg) translateZ(5.5px)",
              background: "linear-gradient(135deg, #ffffff 0%, #f3f0e8 52%, #dcd6c8 100%)",
            }}
            className="absolute inset-0 flex items-center justify-center rounded-full border border-white/80 [backface-visibility:hidden]"
          >
            <span className={cn("px-2 text-center", node.textColor)}>{node.mark}</span>
          </span>

          {/* Front 3D Specular Face */}
          <span
            aria-hidden="true"
            style={{
              transform: "translateZ(5.5px)",
              background: "linear-gradient(135deg, #ffffff 0%, #f3f0e8 52%, #dcd6c8 100%)",
              boxShadow: hovered ? `0 18px 34px -8px ${node.glowColor}` : "inset 0 2px 4px rgba(255,255,255,0.9)",
            }}
            className="absolute inset-0 flex items-center justify-center rounded-full border border-white/80 [backface-visibility:hidden]"
          >
            <span className={cn("px-2 text-center drop-shadow-xs", node.textColor)}>{node.mark}</span>
          </span>
        </motion.button>
      </div>

      {/* Caption */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: EASE, delay: index * 0.08 }}
        className="mt-4"
      >
        <p className={cn("eyebrow text-[10px] tabular-nums", node.textColor)}>{node.period}</p>
        <p className="mt-1 font-serif text-lg leading-tight text-midnight">
          {node.id === "gaman" ? "GAMAN Software" : node.name}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-ink">{node.role}</p>
      </motion.div>
    </div>
  );
}
