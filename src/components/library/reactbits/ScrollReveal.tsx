// Source: React Bits — https://reactbits.dev/text-animations/scroll-reveal (ScrollReveal-TS-TW)
// Adapted: keeps the component's word splitting and staggered, scroll-scrubbed paint;
// the GSAP ScrollTrigger driver is replaced with Motion's useScroll so the site ships a
// single animation engine. Screen readers receive the sentence as plain text.
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

const SCRUB_SPAN = 0.5;
const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

interface ScrollRevealProps {
  children: string;
  baseOpacity?: number;
  stagger?: number;
  containerClassName?: string;
  textClassName?: string;
}

const ScrollReveal = ({
  children,
  baseOpacity = 0.14,
  stagger = 0.05,
  containerClassName = "",
  textClassName = "",
}: ScrollRevealProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const words = useMemo(() => children.split(/(\s+)/), [children]);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start end", "end 0.66"] });

  const paint = useCallback(
    (progress: number) => {
      const pieces = containerRef.current?.querySelectorAll<HTMLElement>("[data-piece]");
      if (!pieces) return;
      const at = progress * (SCRUB_SPAN + Math.max(0, pieces.length - 1) * stagger);
      pieces.forEach((piece, index) => {
        const t = clamp01((at - index * stagger) / SCRUB_SPAN);
        // progress 0 means still below the fold: leave the text at full contrast
        const settled = reduced || progress <= 0 || t >= 1;
        piece.style.opacity = settled ? "" : (baseOpacity + (1 - baseOpacity) * t).toFixed(3);
      });
    },
    [baseOpacity, reduced, stagger],
  );

  useMotionValueEvent(scrollYProgress, "change", paint);

  useEffect(() => {
    const frame = requestAnimationFrame(() => paint(scrollYProgress.get()));
    return () => cancelAnimationFrame(frame);
  }, [paint, scrollYProgress]);

  return (
    <div ref={containerRef} className={containerClassName}>
      <p className="sr-only">{children}</p>
      <p aria-hidden="true" className={cn("block", textClassName)}>
        {words.map((word, index) =>
          word.trim() === "" ? (
            word
          ) : (
            <span key={index} data-piece className="inline-block">
              {word}
            </span>
          ),
        )}
      </p>
    </div>
  );
};

export default ScrollReveal;
