import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { useMediaQuery } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const LIMIT = 6;
const clamp = (value: number) => Math.max(-LIMIT, Math.min(LIMIT, value));

/** Restrained magnetic pull for primary calls to action (fine pointers only). */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 18, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 180, damping: 18, mass: 0.5 });
  const enabled = finePointer && !reduced;

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(clamp((event.clientX - rect.left - rect.width / 2) * 0.16));
    y.set(clamp((event.clientY - rect.top - rect.height / 2) * 0.24));
  };

  const leave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{ x: springX, y: springY }}
      onPointerMove={move}
      onPointerLeave={leave}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}
