import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE } from "./easing";
import { cn } from "@/lib/utils";

const VIEWPORT = { once: true, margin: "0px 0px -8% 0px" } as const;

/** Quiet fade-and-rise used for supporting content. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, ease: EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** A hairline that draws itself from the left. */
export function Rule({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.5, ease: EASE, delay }}
      className={cn("block h-px w-full origin-left bg-line", className)}
    />
  );
}

/**
 * Editorial heading reveal: each line rises out of its own mask.
 * The observer sits on the wrapper because a fully-clipped child never intersects.
 */
export function MaskLines({ lines, delay = 0 }: { lines: ReactNode[]; delay?: number }) {
  return (
    <motion.span initial="hidden" whileInView="show" viewport={VIEWPORT} className="block">
      {lines.map((line, index) => (
        <span key={index} className="-mb-[0.14em] block overflow-hidden pr-[0.08em] pb-[0.14em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: "112%" }, show: { y: "0%" } }}
            transition={{ duration: 1.15, ease: EASE, delay: delay + index * 0.09 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
