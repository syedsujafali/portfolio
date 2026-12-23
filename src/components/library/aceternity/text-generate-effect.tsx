// Source: Aceternity UI — https://ui.aceternity.com/components/text-generate-effect
"use client";
import { motion, stagger, useAnimate, useInView, useReducedMotion } from "motion/react";
import { useEffect } from "react";

export const TextGenerateEffect = ({
  words,
  className,
  filter = true,
  duration = 0.5,
  staggerDelay = 0.045,
}: {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
  staggerDelay?: number;
}) => {
  const [scope, animate] = useAnimate();
  const inView = useInView(scope, { once: true, amount: "some" });
  const reduced = useReducedMotion();
  const wordsArray = words.split(" ");

  useEffect(() => {
    if (!inView || reduced) return;
    animate(
      "span",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
      },
      {
        duration,
        delay: stagger(staggerDelay),
      },
    );
  }, [animate, duration, filter, inView, reduced, staggerDelay]);

  if (reduced) {
    return <p className={className}>{words}</p>;
  }

  return (
    <p ref={scope} className={className}>
      {wordsArray.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="inline-block opacity-0"
          style={{
            filter: filter ? "blur(8px)" : "none",
          }}
        >
          {word}
          {idx < wordsArray.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </p>
  );
};
