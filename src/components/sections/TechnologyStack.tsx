import { useEffect, useRef } from "react";
import { technologyRows } from "@/data/skills";
import { cn } from "@/lib/utils";

const hoverColors = [
  "hover:text-azure",
  "hover:text-coral",
  "hover:text-violet",
  "hover:text-gold",
  "hover:text-emerald",
] as const;

const diamondColors = [
  "border-azure/70",
  "border-coral/70",
  "border-violet/70",
  "border-gold/70",
  "border-emerald/70",
] as const;

export function TechnologyStack() {
  const all = technologyRows.flat();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const group = groupRef.current;
    if (!section || !track || !group) return;

    let offset = 0;
    let rafId = 0;
    let isVisible = true;
    let groupWidth = group.getBoundingClientRect().width;
    let lastTime = performance.now();
    const speedPxPerSec = 115;

    const resizeObserver = new ResizeObserver(([entry]) => {
      groupWidth = entry.contentRect.width;
    });
    resizeObserver.observe(group);

    const step = (now: number) => {
      if (!isVisible) return;
      const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (groupWidth > 0) {
        offset = (offset + speedPxPerSec * dt) % groupWidth;
        track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = isVisible;
        isVisible = entry.isIntersecting;
        if (!wasVisible && isVisible) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(section);

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  const renderItems = (prefix: string) =>
    all.map((tech, techIndex) => (
      <span key={`${prefix}-${tech.name}`} className="flex shrink-0 items-center">
        <span className="px-6 lg:px-9">
          <span
            className={cn(
              "block font-serif text-2xl leading-none whitespace-nowrap transition-colors duration-300 lg:text-[1.85rem]",
              hoverColors[techIndex % hoverColors.length],
            )}
          >
            {tech.name}
          </span>
          <span className="eyebrow mt-1.5 block text-[0.5625rem] text-silver/80">{tech.kind}</span>
        </span>
        <span className={cn("size-1.5 shrink-0 rotate-45 border", diamondColors[techIndex % diamondColors.length])} />
      </span>
    ));

  return (
    <section ref={sectionRef} aria-label="Technology stack" className="relative overflow-hidden bg-graphite py-3.5 lg:py-4">
      <ul className="sr-only">
        {all.map((tech) => (
          <li key={tech.name}>
            {tech.name} ({tech.kind})
          </li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        <div ref={trackRef} className="flex w-max will-change-transform [backface-visibility:hidden]">
          <div ref={groupRef} className="flex shrink-0 items-center">
            {renderItems("a")}
          </div>
          <div className="flex shrink-0 items-center">{renderItems("b")}</div>
        </div>
      </div>
    </section>
  );
}
