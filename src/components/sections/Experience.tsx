import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { OfficeModel3D, type OfficeStageId } from "@/components/visuals/OfficeModel3D";
import { experience } from "@/data/experience";
import { cn } from "@/lib/utils";

// Chronological progression from earliest (2015) to present (Wipro)
const chronological = [...experience].reverse();

export function Experience() {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLElement>(null);
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const startYear = chronological[0].start[0];

  const [activeIndex, setActiveIndex] = useState(0);
  const [displayYear, setDisplayYear] = useState<number | "Present">(startYear);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 70, damping: 28, mass: 0.65 });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const idx = Math.min(chronological.length - 1, Math.max(0, Math.round(latest * (chronological.length - 1))));
    setActiveIndex(idx);

    const rawYear = Math.round(startYear + (currentYear - startYear) * Math.min(1, Math.max(0, latest)));
    setDisplayYear(latest >= 0.96 ? "Present" : rawYear);
  });

  const activeRole = chronological[activeIndex];

  return (
    <section
      ref={trackRef}
      id="experience"
      aria-label="Career Journey 3D Office"
      className={cn(
        "relative isolate bg-[#0c0e1a] text-ivory",
        reduced ? "h-svh" : "min-h-[1400vh]",
      )}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <OfficeModel3D
          stage={activeRole.id as OfficeStageId}
          displayYear={displayYear}
          scrollProgress={reduced ? undefined : smoothProgress}
          fullScreen
          reducedMotion={Boolean(reduced)}
        />
      </div>
    </section>
  );
}
