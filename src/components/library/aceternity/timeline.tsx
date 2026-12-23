// Source: Aceternity UI — https://ui.aceternity.com/components/timeline
// Copied from the official registry and adapted to this design system:
// keeps the scroll-linked progress beam; layout, colours and semantics are custom.
import { motion, useScroll, useTransform } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  /** Sticky marker shown in the left column (md and up). */
  title: React.ReactNode;
  content: React.ReactNode;
  current?: boolean;
}

export const Timeline = ({ data }: { data: TimelineEntry[] }) => {
  const ref = useRef<HTMLOListElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 65%"] });
  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.04], [0, 1]);

  return (
    <div className="relative [--col:0px] [--gutter:1.75rem] md:[--col:12rem] md:[--gutter:5rem] xl:[--col:18rem] xl:[--gutter:7rem]">
      <ol ref={ref} className="relative">
        {data.map((item) => (
          <li
            key={item.id}
            id={`role-${item.id}`}
            className="relative grid scroll-mt-28 grid-cols-[var(--gutter)_minmax(0,1fr)] pb-20 last:pb-0 md:grid-cols-[var(--col)_var(--gutter)_minmax(0,1fr)] md:pb-28"
          >
            <div className="hidden self-start md:sticky md:top-32 md:block">{item.title}</div>

            <div aria-hidden="true" className="relative flex justify-center">
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: "0px 0px -35% 0px" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "relative z-10 mt-4 block size-[11px] rotate-45 border",
                  item.current ? "border-emerald bg-emerald" : "border-violet/70 bg-[#121424]",
                )}
              >
                {item.current && (
                  <span className="absolute -inset-1 animate-ping border border-emerald/50 [animation-duration:3s] motion-reduce:hidden" />
                )}
              </motion.span>
            </div>

            <div className="min-w-0">{item.content}</div>
          </li>
        ))}
      </ol>

      {/* track + progress beam */}
      <div
        aria-hidden="true"
        style={{ height }}
        className="absolute top-0 left-[calc(var(--gutter)/2)] w-px -translate-x-1/2 overflow-hidden bg-[linear-gradient(to_bottom,transparent,rgb(255_255_255/0.14)_4%,rgb(255_255_255/0.14)_94%,transparent)] md:left-[calc(var(--col)+var(--gutter)/2)]"
      >
        <motion.div
          style={{ height: heightTransform, opacity: opacityTransform }}
          className="absolute inset-x-0 top-0 w-px bg-gradient-to-t from-coral via-violet via-[45%] to-emerald/0"
        />
      </div>
    </div>
  );
};
