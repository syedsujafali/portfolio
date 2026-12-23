// Source: Aceternity UI — https://ui.aceternity.com/components/hover-border-gradient
// Copied from the official registry and adapted to this design system: the travelling
// highlight now runs only while hovered or focused (no endless loop), honours reduced
// motion, and uses square corners with a champagne highlight.
import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type Direction = "TOP" | "LEFT" | "BOTTOM" | "RIGHT";
const directions: Direction[] = ["TOP", "LEFT", "BOTTOM", "RIGHT"];

const movingMap: Record<Direction, string> = {
  TOP: "radial-gradient(30% 70% at 50% 0%, #2EC4B6 0%, rgba(46,196,182,0) 100%)",
  LEFT: "radial-gradient(18% 60% at 0% 50%, #A78BFA 0%, rgba(167,139,250,0) 100%)",
  BOTTOM: "radial-gradient(30% 70% at 50% 100%, #FF6B6B 0%, rgba(255,107,107,0) 100%)",
  RIGHT: "radial-gradient(18% 60% at 100% 50%, #F4A261 0%, rgba(244,162,97,0) 100%)",
};

export function HoverBorderGradient({
  children,
  containerClassName,
  className,
  as: Tag = "button",
  duration = 0.7,
  clockwise = true,
  ...props
}: React.PropsWithChildren<
  {
    as?: React.ElementType;
    containerClassName?: string;
    className?: string;
    duration?: number;
    clockwise?: boolean;
  } & React.AnchorHTMLAttributes<HTMLElement>
>) {
  const [active, setActive] = useState(false);
  const [direction, setDirection] = useState<Direction>("TOP");
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active || reduced) return;
    const interval = window.setInterval(() => {
      setDirection((current) => {
        const index = directions.indexOf(current);
        const step = clockwise ? directions.length - 1 : 1;
        return directions[(index + step) % directions.length];
      });
    }, duration * 1000);
    return () => window.clearInterval(interval);
  }, [active, reduced, duration, clockwise]);

  return (
    <Tag
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className={cn(
        "relative flex h-min w-fit items-center justify-center overflow-hidden rounded-[2px] bg-violet/35 p-px",
        containerClassName,
      )}
      {...props}
    >
      <div className={cn("relative z-10 w-full rounded-[1px] px-6 py-4", className)}>{children}</div>
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 z-0 rounded-[inherit]"
        style={{ filter: "blur(1px)" }}
        initial={{ background: movingMap.TOP }}
        animate={{ background: movingMap[direction] }}
        transition={{ ease: "linear", duration }}
      />
    </Tag>
  );
}
