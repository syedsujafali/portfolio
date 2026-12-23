import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE_CURTAIN } from "./easing";
import { DotPattern } from "@/components/library/magicui/dot-pattern";

const FULL_NAME = "Atif Khan";
const SPARK_COLORS = ["#2ec4b6", "#a78bfa", "#ff6b6b", "#f4a261", "#34d399"] as const;

type Phase = "typing" | "split" | "parting" | "done";

type Spark = {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
};

/**
 * Interactive, animated split-curtain preloader:
 * - Magic UI DotPattern + Motion 3D Z-depth parallax & cursor aura
 * - Interactive cursor diamond trail + click particle burst
 * - Types "Atif Khan" big & wide, slices down the center, left slides down & right slides up
 */
export function PageTransition({ onReveal }: { onReveal: () => void }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("typing");
  const [charCount, setCharCount] = useState(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const revealedRef = useRef(false);
  const lastSparkRef = useRef(0);

  // Interactive cursor glow & 3D tilt
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const glowX = useMotionValue(typeof window !== "undefined" ? window.innerWidth * 0.5 : 500);
  const glowY = useMotionValue(typeof window !== "undefined" ? window.innerHeight * 0.5 : 400);

  const tiltX = useSpring(useTransform(normY, [-0.5, 0.5], [12, -12]), { stiffness: 180, damping: 22 });
  const tiltY = useSpring(useTransform(normX, [-0.5, 0.5], [-12, 12]), { stiffness: 180, damping: 22 });
  const shiftX = useSpring(useTransform(normX, [-0.5, 0.5], [-14, 14]), { stiffness: 140, damping: 24 });
  const shiftY = useSpring(useTransform(normY, [-0.5, 0.5], [-10, 10]), { stiffness: 140, damping: 24 });
  const smoothGlowX = useSpring(glowX, { stiffness: 120, damping: 24 });
  const smoothGlowY = useSpring(glowY, { stiffness: 120, damping: 24 });
  const cursorAura = useMotionTemplate`radial-gradient(500px circle at ${smoothGlowX}px ${smoothGlowY}px, rgb(46 196 182 / 0.24), rgb(167 139 250 / 0.16) 42%, rgb(255 107 107 / 0.07) 72%, transparent 100%)`;

  const triggerReveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    onReveal();
  }, [onReveal]);

  useEffect(() => {
    if (reduced) {
      triggerReveal();
      setPhase("done");
      return;
    }

    if (phase === "typing") {
      if (charCount < FULL_NAME.length) {
        const timer = window.setTimeout(() => setCharCount((c) => c + 1), 85);
        return () => window.clearTimeout(timer);
      }
      const pauseTimer = window.setTimeout(() => setPhase("split"), 340);
      return () => window.clearTimeout(pauseTimer);
    }

    if (phase === "split") {
      const splitTimer = window.setTimeout(() => {
        setPhase("parting");
        triggerReveal();
      }, 440);
      return () => window.clearTimeout(splitTimer);
    }

    if (phase === "parting") {
      const doneTimer = window.setTimeout(() => setPhase("done"), 900);
      return () => window.clearTimeout(doneTimer);
    }
  }, [charCount, phase, reduced, triggerReveal]);

  if (reduced || phase === "done") return null;

  const typed = FULL_NAME.slice(0, charCount);
  const leftText = typed.slice(0, 4); // "Atif"
  const rightText = typed.slice(4); // " Khan"
  const isSplitting = phase === "split" || phase === "parting";
  const isParting = phase === "parting";
  const progressPct = Math.round((charCount / FULL_NAME.length) * 100);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    normX.set(e.clientX / window.innerWidth - 0.5);
    normY.set(e.clientY / window.innerHeight - 0.5);
    glowX.set(e.clientX);
    glowY.set(e.clientY);

    const now = performance.now();
    if (!isParting && now - lastSparkRef.current > 45) {
      lastSparkRef.current = now;
      const id = now + Math.random();
      setSparks((prev) => [
        ...prev.slice(-14),
        {
          id,
          x: e.clientX,
          y: e.clientY,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          size: 5 + Math.random() * 4,
        },
      ]);
    }
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onClick={() => {
        setCharCount(FULL_NAME.length);
        setPhase("parting");
        triggerReveal();
      }}
      className="fixed inset-0 z-[100] cursor-pointer select-none overflow-hidden [perspective:1200px]"
    >
      {/* Left Panel — holds "Atif" and slides DOWN */}
      <motion.div
        initial={{ y: "0%" }}
        animate={{ y: isParting ? "100%" : "0%" }}
        transition={{ duration: 0.85, ease: EASE_CURTAIN }}
        className="absolute inset-y-0 left-0 flex w-1/2 items-center justify-end overflow-hidden bg-midnight pr-4 sm:pr-7 [transform-style:preserve-3d]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_60%_at_90%_50%,rgb(46_196_182/0.16),transparent_70%),radial-gradient(50%_50%_at_15%_15%,rgb(52_211_153/0.1),transparent_70%)]" />
        <DotPattern width={26} height={26} cr={1} className="fill-white/12 opacity-65" />
        <motion.div style={{ background: cursorAura }} className="pointer-events-none absolute inset-0" />

        <motion.span
          style={{ rotateX: tiltX, rotateY: tiltY, x: shiftX, y: shiftY, translateZ: 30 }}
          animate={{ x: isSplitting ? -28 : 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative font-serif text-[20vw] leading-none tracking-[0.07em] text-ivory drop-shadow-[0_14px_32px_rgba(0,0,0,0.45)] sm:text-[17vw] lg:text-[min(15vw,17.5rem)]"
        >
          {leftText}
          {phase === "typing" && charCount <= 4 && <TypingCaret />}
        </motion.span>
      </motion.div>

      {/* Right Panel — holds "Khan" and slides UP */}
      <motion.div
        initial={{ y: "0%" }}
        animate={{ y: isParting ? "-100%" : "0%" }}
        transition={{ duration: 0.85, ease: EASE_CURTAIN }}
        className="absolute inset-y-0 right-0 flex w-1/2 items-center justify-start overflow-hidden bg-midnight pl-4 sm:pl-7 [transform-style:preserve-3d]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_60%_at_10%_50%,rgb(167_139_250/0.16),transparent_70%),radial-gradient(50%_50%_at_85%_85%,rgb(255_107_107/0.11),transparent_70%)]" />
        <DotPattern width={26} height={26} cr={1} className="fill-white/12 opacity-65" />
        <motion.div style={{ background: cursorAura }} className="pointer-events-none absolute inset-0" />

        <motion.span
          style={{ rotateX: tiltX, rotateY: tiltY, x: shiftX, y: shiftY, translateZ: 30 }}
          animate={{ x: isSplitting ? 28 : 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative font-serif text-[20vw] leading-none tracking-[0.07em] italic bg-gradient-to-r from-azure via-violet to-coral bg-clip-text pr-[0.1em] text-transparent drop-shadow-[0_14px_32px_rgba(0,0,0,0.45)] sm:text-[17vw] lg:text-[min(15vw,17.5rem)]"
        >
          {rightText.trimStart()}
          {phase === "typing" && charCount > 4 && <TypingCaret />}
        </motion.span>
      </motion.div>

      {/* Interactive Cursor Spark Trail */}
      {!isParting &&
        sparks.map((s) => (
          <motion.span
            key={s.id}
            initial={{ opacity: 0.85, scale: 1, rotate: 45 }}
            animate={{ opacity: 0, scale: 0, y: -14, rotate: 135 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              backgroundColor: s.color,
            }}
            className="pointer-events-none fixed -translate-x-1/2 -translate-y-1/2 rounded-[1px]"
          />
        ))}

      {/* Center Vertical Split Seam */}
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          isParting
            ? { scaleY: 1, opacity: 0 }
            : isSplitting
              ? { scaleY: 1, opacity: 1 }
              : { scaleY: 0, opacity: 0 }
        }
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 origin-center bg-gradient-to-b from-azure via-violet to-coral shadow-[0_0_28px_rgb(46_196_182/0.7)]"
      />

      {/* Bottom Progress Bar Only */}
      {!isParting && (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center px-6">
          <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-azure via-violet to-coral"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function TypingCaret() {
  return (
    <span className="ml-1 inline-block h-[0.78em] w-[3px] translate-y-[0.05em] animate-[caret-blink_0.8s_steps(1,end)_infinite] bg-gradient-to-b from-azure via-violet to-coral" />
  );
}
