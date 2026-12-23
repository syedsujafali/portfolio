// Source: Magic UI — https://magicui.design/docs/components/hyper-text
"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

interface HyperTextProps {
  children: string;
  className?: string;
  duration?: number;
  animateOnHover?: boolean;
}

export function HyperText({
  children,
  className,
  duration = 800,
  animateOnHover = true,
}: HyperTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const reduced = useReducedMotion();
  const [displayText, setDisplayText] = useState(children);
  const [triggerCount, setTriggerCount] = useState(0);

  useEffect(() => {
    if (inView && triggerCount === 0) {
      setTriggerCount(1);
    }
  }, [inView, triggerCount]);

  useEffect(() => {
    if (reduced || triggerCount === 0) {
      setDisplayText(children);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const len = children.length;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(progress * len);

      const next = children
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (idx <= revealed) return children[idx];
          return ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
        })
        .join("");

      setDisplayText(next);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        setDisplayText(children);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [children, duration, reduced, triggerCount]);

  return (
    <span
      ref={ref}
      onMouseEnter={animateOnHover ? () => setTriggerCount((c) => c + 1) : undefined}
      className={cn("inline-block", className)}
    >
      {displayText}
    </span>
  );
}
