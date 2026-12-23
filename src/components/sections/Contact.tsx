import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/animations/Magnetic";
import { MaskLines } from "@/components/animations/Reveal";
import { navItems, profile } from "@/data/profile";

interface WaterWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  speed: number;
  lineWidth: number;
}

interface FloatingDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/** Interactive liquid-glass canvas with cursor wake trail, drifting droplets, and concentric click waves. */
function LiquidWaterCanvas({
  containerRef,
  reducedMotion,
  waveSignal,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  waveSignal: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wavesRef = useRef<WaterWave[]>([]);
  const pointerRef = useRef({ x: -9999, y: -9999, lastWakeX: -9999, lastWakeY: -9999, active: false });

  useEffect(() => {
    if (waveSignal === 0 || reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;
    const cx = container.clientWidth * 0.5;
    const cy = container.clientHeight * 0.6;
    wavesRef.current.push(
      { x: cx, y: cy, radius: 10, alpha: 0.8, speed: 4.8, lineWidth: 1.6 },
      { x: cx, y: cy, radius: 4, alpha: 0.5, speed: 3.4, lineWidth: 1.1 },
    );
  }, [waveSignal, containerRef, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let drops: FloatingDrop[] = [];

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
          })
        : null;
    io?.observe(container);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(44, Math.max(18, Math.floor((width * height) / 26000)));
      drops = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1.5 + Math.random() * 2,
      }));
    };

    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ptr = pointerRef.current;
      ptr.x = x;
      ptr.y = y;
      ptr.active = true;

      // Spawn subtle cursor-wake ripple as pointer glides across the water
      if (!reducedMotion && Math.hypot(x - ptr.lastWakeX, y - ptr.lastWakeY) > 34) {
        ptr.lastWakeX = x;
        ptr.lastWakeY = y;
        wavesRef.current.push({ x, y, radius: 4, alpha: 0.28, speed: 1.85, lineWidth: 0.9 });
      }
    };

    const onLeave = () => {
      pointerRef.current.active = false;
    };

    const onClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      wavesRef.current.push(
        { x, y, radius: 6, alpha: 0.85, speed: 4.5, lineWidth: 1.7 },
        { x, y, radius: 2, alpha: 0.6, speed: 3.3, lineWidth: 1.2 },
        { x, y, radius: 0, alpha: 0.38, speed: 2.3, lineWidth: 0.9 },
      );
    };

    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("click", onClick);

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;

      if (!reducedMotion) {
        const t = now * 0.00055;
        const gx = width * (0.5 + Math.sin(t) * 0.24);
        const gy = height * (0.45 + Math.cos(t * 0.8) * 0.2);
        const grad = ctx.createRadialGradient(gx, gy, 20, gx, gy, Math.max(width, 460) * 0.55);
        grad.addColorStop(0, "rgba(112, 155, 255, 0.12)");
        grad.addColorStop(0.5, "rgba(46, 196, 182, 0.06)");
        grad.addColorStop(1, "rgba(8, 19, 33, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      for (const d of drops) {
        if (!reducedMotion) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < 0 || d.x > width) d.vx *= -1;
          if (d.y < 0 || d.y > height) d.vy *= -1;
        }
        if (ptr.active) {
          const dist = Math.hypot(ptr.x - d.x, ptr.y - d.y);
          if (dist < 160) {
            ctx.strokeStyle = `rgba(112, 155, 255, ${(1 - dist / 160) * 0.28})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(ptr.x, ptr.y);
            ctx.lineTo(d.x, d.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(243, 240, 232, 0.22)";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const active: WaterWave[] = [];
      for (const w of wavesRef.current) {
        w.radius += w.speed;
        w.alpha *= 0.966;
        if (w.alpha > 0.015) {
          ctx.strokeStyle = `rgba(112, 155, 255, ${w.alpha * 0.7})`;
          ctx.lineWidth = w.lineWidth;
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
          ctx.stroke();

          if (w.radius > 10 && w.lineWidth > 1) {
            ctx.strokeStyle = `rgba(243, 240, 232, ${w.alpha * 0.3})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.arc(w.x, w.y, w.radius - 6, 0, Math.PI * 2);
            ctx.stroke();
          }
          active.push(w);
        }
      }
      wavesRef.current = active;
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener("resize", resize);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("click", onClick);
    };
  }, [containerRef, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = Boolean(useReducedMotion());
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [linkedinHovered, setLinkedinHovered] = useState(false);
  const [waveSignal, setWaveSignal] = useState(0);

  // Scroll-driven parallax & reveal for the wide bottom name
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end end"],
  });
  const nameY = useTransform(scrollYProgress, [0.35, 1], [36, 0]);
  const nameOpacity = useTransform(scrollYProgress, [0.35, 0.95], [0.35, 1]);

  const letters = profile.name.toUpperCase().split("");

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden bg-[#081321] text-[#F3F0E8]"
    >
      <LiquidWaterCanvas containerRef={sectionRef} reducedMotion={reduced} waveSignal={waveSignal} />

      <div className="container-x relative z-10 pt-24 lg:pt-36">
        <h2
          id="contact-title"
          className="font-serif text-[clamp(3rem,8vw,7.5rem)] leading-[0.94] tracking-[-0.025em]"
        >
          <MaskLines
            lines={[
              "Let’s Connect and",
              <span className="lg:pl-[1.1em]">
                Explore What’s{" "}
                <em className="bg-gradient-to-r from-[#709BFF] via-[#a78bfa] to-[#C5AA7A] bg-clip-text text-transparent">
                  Possible.
                </em>
              </span>,
            ]}
          />
        </h2>
      </div>

      {/* Full-Bleed Liquid-Glass Footer */}
      <footer className="relative z-10 mt-16 w-full border-t border-[#F3F0E8]/14 bg-gradient-to-b from-[#101B2A]/60 via-[#081321]/80 to-[#060e19] pt-12 pb-10 backdrop-blur-md lg:mt-20 lg:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/[0.05] to-transparent"
        />

        <div className="container-x relative z-10">
          {/* Liquid-Glass Magnetic Nav Dock & Interactive LinkedIn Portal */}
          <div className="flex flex-col justify-between gap-10 border-b border-[#F3F0E8]/12 pb-12 lg:flex-row lg:items-center">
            <nav aria-label="Footer navigation" onMouseLeave={() => setHoveredNav(null)}>
              <ul className="flex flex-wrap items-center gap-2 sm:gap-3">
                {navItems.map((item, idx) => {
                  const isHovered = hoveredNav === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onMouseEnter={() => setHoveredNav(item.id)}
                        onClick={() => setWaveSignal((n) => n + 1)}
                        className="relative inline-flex items-baseline gap-2 rounded-full px-4 py-2 text-sm text-[#F3F0E8]/85 transition-colors duration-200 hover:text-[#F3F0E8]"
                      >
                        {isHovered && (
                          <motion.span
                            layoutId="footer-nav-pill"
                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                            className="absolute inset-0 -z-10 rounded-full border border-[#709BFF]/40 bg-[#709BFF]/15 backdrop-blur-md"
                          />
                        )}
                        <span className="font-mono text-[10px] text-[#9BA9B8]/75">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Interactive LinkedIn Hover Portal */}
            <div
              className="relative w-fit"
              onMouseEnter={() => setLinkedinHovered(true)}
              onMouseLeave={() => setLinkedinHovered(false)}
            >
              <AnimatePresence>
                {linkedinHovered && !reduced && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="pointer-events-none absolute -top-11 left-0 whitespace-nowrap rounded-full border border-[#709BFF]/40 bg-[#101B2A]/95 px-3.5 py-1 font-mono text-[11px] text-[#709BFF] shadow-lg backdrop-blur-xl sm:left-auto sm:right-0"
                  >
                    {profile.linkedinLabel}
                  </motion.div>
                )}
              </AnimatePresence>

              <Magnetic>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setWaveSignal((n) => n + 1)}
                  className="group inline-flex items-center gap-3 rounded-full border border-[#709BFF]/55 bg-[#709BFF]/15 px-7 py-3.5 text-sm font-medium text-[#F3F0E8] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#709BFF] hover:text-[#081321]"
                >
                  <span>LinkedIn</span>
                  <span className="relative block size-4 overflow-hidden" aria-hidden="true">
                    <ArrowUpRight className="absolute size-4 transition-transform duration-300 group-hover:translate-x-4 group-hover:-translate-y-4" />
                    <ArrowUpRight className="absolute size-4 -translate-x-4 translate-y-4 transition-transform duration-300 group-hover:translate-x-0 group-hover:translate-y-0" />
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Magnetic>
            </div>
          </div>

          {/* Wide & Big Scroll-Parallax + Interactive Letter-Wave Name */}
          <motion.div
            style={reduced ? undefined : { y: nameY, opacity: nameOpacity }}
            className="mt-10 select-none pt-4"
          >
            <h3
              aria-label={profile.name}
              className="flex w-full items-center justify-between font-serif text-[clamp(1.35rem,7.2vw,8.25rem)] leading-[0.9] uppercase"
            >
              {letters.map((char, idx) =>
                char === " " ? (
                  <span key={`space-${idx}`} className="w-[0.3em]" aria-hidden="true" />
                ) : (
                  <motion.span
                    key={`${char}-${idx}`}
                    whileHover={
                      reduced
                        ? undefined
                        : {
                            y: -14,
                            scale: 1.12,
                            color: "#709BFF",
                          }
                    }
                    transition={{ type: "spring", stiffness: 380, damping: 18 }}
                    className="inline-block cursor-default text-[#F3F0E8]/22 transition-colors duration-200 hover:text-[#709BFF]"
                  >
                    {char}
                  </motion.span>
                ),
              )}
            </h3>
          </motion.div>
        </div>
      </footer>
    </section>
  );
}
