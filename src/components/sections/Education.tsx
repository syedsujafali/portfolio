import { Award, GraduationCap } from "lucide-react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MaskLines, Reveal } from "@/components/animations/Reveal";
import { Guilloche } from "@/components/visuals/Guilloche";
import { education } from "@/data/profile";
import { cn } from "@/lib/utils";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  color: string;
  alpha: number;
}

const CONFETTI_COLORS = ["#3730a3", "#0f766e", "#b45309", "#e11d48", "#eab308", "#0284c7"];

const MILESTONES = [
  { year: "2010", title: "Matriculation", detail: "Started B.Tech at JNTU Hyderabad — mathematics, mechanics & structured problem solving." },
  { year: "2012", title: "Systems & Modeling", detail: "Built analytical modeling habits that later translated directly into database architecture." },
  { year: "2014", title: "Graduated B.Tech", detail: "Completed Bachelor of Technology in Civil Engineering Technologies/Technicians." },
] as const;

/** Playful interactive canvas with magnetic constellation, click ripples, and celebratory confetti bursts. */
function PlayfulAcademicCanvas({
  reducedMotion,
  burstSignal,
}: {
  reducedMotion: boolean;
  burstSignal: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const ripplesRef = useRef<Ripple[]>([]);
  const confettiRef = useRef<ConfettiPiece[]>([]);

  const spawnConfetti = useCallback((cx: number, cy: number, count = 34) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      confettiRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        alpha: 1,
      });
    }
  }, []);

  useEffect(() => {
    if (burstSignal === 0 || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    spawnConfetti(w * 0.5, h * 0.42, 48);
    ripplesRef.current.push({ x: w * 0.5, y: h * 0.42, radius: 14, alpha: 1 });
  }, [burstSignal, reducedMotion, spawnConfetti]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
          })
        : null;
    io?.observe(canvas);

    const palette = ["rgba(55, 48, 163, 0.34)", "rgba(15, 118, 110, 0.34)", "rgba(161, 98, 7, 0.3)"];
    let nodes: NodePoint[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(54, Math.max(24, Math.floor((width * height) / 22000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 2 + (i % 3),
        color: palette[i % palette.length],
      }));
    };

    resize();
    window.addEventListener("resize", resize);

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;
      ctx.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          if (ptr.active) {
            const dx = ptr.x - n.x;
            const dy = ptr.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170 && dist > 1) {
              n.x -= (dx / dist) * 0.55;
              n.y -= (dy / dist) * 0.55;
            }
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.16;
            ctx.strokeStyle = `rgba(55, 48, 163, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        if (ptr.active) {
          const pDist = Math.hypot(ptr.x - n.x, ptr.y - n.y);
          if (pDist < 195) {
            const alpha = (1 - pDist / 195) * 0.32;
            ctx.strokeStyle = `rgba(15, 118, 110, ${alpha})`;
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(ptr.x, ptr.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ripples
      const nextRipples: Ripple[] = [];
      for (const rip of ripplesRef.current) {
        rip.radius += 4.5;
        rip.alpha *= 0.955;
        if (rip.alpha > 0.02) {
          ctx.strokeStyle = `rgba(55, 48, 163, ${rip.alpha * 0.48})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(15, 118, 110, ${rip.alpha * 0.32})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.radius * 0.65, 0, Math.PI * 2);
          ctx.stroke();

          nextRipples.push(rip);
        }
      }
      ripplesRef.current = nextRipples;

      // Confetti Physics
      const nextConfetti: ConfettiPiece[] = [];
      for (const c of confettiRef.current) {
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.16; // gravity
        c.vx *= 0.99;
        c.rot += c.vRot;
        c.alpha *= 0.986;

        if (c.alpha > 0.04 && c.y < height + 30) {
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.globalAlpha = c.alpha;
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.66);
          ctx.restore();
          nextConfetti.push(c);
        }
      }
      confettiRef.current = nextConfetti;
    };

    rafId = requestAnimationFrame(render);

    const sectionEl = canvas.closest("section");
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      ripplesRef.current.push({ x, y, radius: 10, alpha: 1 });
      if (!reducedMotion) spawnConfetti(x, y, 22);
    };

    sectionEl?.addEventListener("pointermove", onMove);
    sectionEl?.addEventListener("pointerleave", onLeave);
    sectionEl?.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener("resize", resize);
      sectionEl?.removeEventListener("pointermove", onMove);
      sectionEl?.removeEventListener("pointerleave", onLeave);
      sectionEl?.removeEventListener("click", onClick);
    };
  }, [reducedMotion, spawnConfetti]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-32 left-1/4 size-[34rem] rounded-full bg-indigo-ink/[0.07] blur-3xl" />
      <div className="absolute -bottom-32 right-1/5 size-[30rem] rounded-full bg-teal-ink/[0.08] blur-3xl" />
      <div className="absolute top-1/2 left-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-bronze/[0.06] blur-3xl" />
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

export function Education() {
  const reduced = Boolean(useReducedMotion());
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [activeMilestone, setActiveMilestone] = useState(2);
  const [burstSignal, setBurstSignal] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const springConfig = { stiffness: 180, damping: 22, mass: 0.5 };
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [11, -11]), springConfig);
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-13, 13]), springConfig);
  const sheenX = useSpring(glareX, springConfig);
  const sheenY = useSpring(glareY, springConfig);

  const sheenBackground = useMotionTemplate`radial-gradient(500px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.6), rgba(55,48,163,0.08) 45%, transparent 72%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    mouseX.set(0);
    mouseY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  const triggerCelebrate = () => {
    setBurstSignal((n) => n + 1);
  };

  return (
    <section id="education" aria-labelledby="education-title" className="relative overflow-hidden bg-ivory text-midnight">
      <PlayfulAcademicCanvas reducedMotion={reduced} burstSignal={burstSignal} />

      <div className="container-x relative z-10 py-24 lg:py-36">
        <h2
          id="education-title"
          className="mx-auto max-w-5xl text-center font-serif text-[clamp(2.5rem,5.2vw,5rem)] leading-[1] tracking-[-0.018em]"
        >
          <MaskLines lines={["Academic Foundation.", <em className="text-indigo-ink">Continuous Technical Growth.</em>]} />
        </h2>

        <Reveal className="mx-auto mt-14 max-w-6xl lg:mt-20">
          {/* Outer 3D Tilt Stage */}
          <div style={{ perspective: "1400px" }}>
            <motion.div
              ref={cardRef}
              onPointerEnter={() => setHovered(true)}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                setFlipped((f) => !f);
              }}
              style={
                reduced
                  ? undefined
                  : {
                    rotateX: tiltX,
                    rotateY: tiltY,
                    transformStyle: "preserve-3d",
                  }
              }
              className="relative cursor-pointer"
            >
              {/* Inner 180° Flippable 3D Card */}
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 140, damping: 18, mass: 0.7 }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative grid"
              >
                {/* FRONT FACE: 3D Certificate */}
                <div
                  style={{ backfaceVisibility: "hidden", transformStyle: "preserve-3d" }}
                  className="col-start-1 row-start-1 relative rounded-2xl border border-indigo-ink/55 bg-ivory/95 p-2 shadow-[0_28px_70px_-22px_rgba(30,27,75,0.22),12px_12px_0_0_rgba(55,48,163,0.12)] backdrop-blur-sm sm:p-3"
                >
                  {!reduced && (
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 rounded-2xl transition-opacity duration-300"
                      style={{
                        background: sheenBackground,
                        opacity: hovered ? 0.85 : 0.25,
                      }}
                    />
                  )}

                  <div
                    className="relative overflow-hidden rounded-xl border border-teal-ink/45 bg-gradient-to-br from-ivory via-[#f8f5ec] to-[#f1ede2]"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    <Guilloche className="absolute -top-40 -right-40 size-[26rem] text-indigo-ink/20 [transform:translateZ(16px)] lg:-top-48 lg:-right-44 lg:size-[34rem]" />
                    <Guilloche className="absolute -bottom-44 -left-44 size-[24rem] text-bronze/20 [transform:translateZ(16px)]" />

                    <div className="relative px-5 pt-12 pb-6 text-center sm:px-12 lg:px-16 lg:pt-16">
                      {/* Interactive 3D Seal Button (click to pop confetti!) */}
                      <motion.button
                        type="button"
                        onClick={triggerCelebrate}
                        whileHover={{ scale: 1.12, rotate: 8 }}
                        whileTap={{ scale: 0.9 }}
                        title="Click seal to celebrate!"
                        className="mx-auto mb-5 flex size-16 cursor-pointer items-center justify-center rounded-full border-2 border-indigo-ink/35 bg-gradient-to-br from-ivory to-[#ebe4d2] shadow-[0_12px_28px_-8px_rgba(55,48,163,0.35)]"
                        style={{ transform: "translateZ(48px)" }}
                      >
                        <GraduationCap className="size-7 text-indigo-ink" />
                      </motion.button>

                      <h3
                        className="mx-auto mt-2 max-w-3xl font-serif text-[2rem] leading-[1.08] sm:text-[2.75rem] lg:text-[3.75rem]"
                        style={{ transform: "translateZ(42px)" }}
                      >
                        {education.institution}
                      </h3>

                      <div
                        aria-hidden="true"
                        className="mx-auto mt-9 flex max-w-xs items-center gap-3"
                        style={{ transform: "translateZ(26px)" }}
                      >
                        <span className="h-px flex-1 bg-teal-ink/45" />
                        <span className="size-2 rotate-45 bg-bronze" />
                        <span className="h-px flex-1 bg-indigo-ink/45" />
                      </div>

                      <dl
                        className="mt-12 grid grid-cols-1 border-t border-ink-line text-left md:grid-cols-[1fr_1.25fr_0.7fr] lg:mt-14"
                        style={{ transform: "translateZ(30px)" }}
                      >
                        <Field label="Degree" value={education.degree} />
                        <Field label="Field of study" value={education.field} />
                        <Field label="Study period" value={`${education.start} – ${education.end}`} />
                      </dl>
                    </div>
                  </div>
                </div>

                {/* BACK FACE: Playful Interactive 2010–2014 Journey */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    transformStyle: "preserve-3d",
                  }}
                  className="col-start-1 row-start-1 relative rounded-2xl border border-teal-ink/55 bg-ivory/95 p-2 shadow-[0_28px_70px_-22px_rgba(15,118,110,0.22),12px_12px_0_0_rgba(15,118,110,0.12)] backdrop-blur-sm sm:p-3"
                >
                  <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-indigo-ink/35 bg-gradient-to-br from-[#f6f4ec] via-ivory to-[#e9f0ee] px-6 py-10 sm:px-12 lg:py-14">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="eyebrow text-teal-ink">2010 – 2014 Interactive Milestones</p>
                        <h3 className="mt-2 font-serif text-3xl text-midnight sm:text-4xl">
                          Four Years at JNTU Hyderabad
                        </h3>
                      </div>
                      <Award className="size-10 text-bronze" />
                    </div>

                    <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
                      {MILESTONES.map((item, idx) => {
                        const active = activeMilestone === idx;
                        return (
                          <motion.button
                            key={item.year}
                            type="button"
                            onClick={() => setActiveMilestone(idx)}
                            whileHover={{ y: -4 }}
                            whileTap={{ scale: 0.98 }}
                            className={cn(
                              "rounded-xl border p-5 text-left transition-all",
                              active
                                ? "border-indigo-ink bg-indigo-ink text-ivory shadow-lg"
                                : "border-ink-line bg-ivory/80 text-midnight hover:border-indigo-ink/45",
                            )}
                          >
                            <span
                              className={cn(
                                "font-mono text-xs uppercase tracking-widest",
                                active ? "text-ivory/80" : "text-teal-ink",
                              )}
                            >
                              {item.year}
                            </span>
                            <p className="mt-2 font-serif text-2xl">{item.title}</p>
                            <p
                              className={cn(
                                "mt-2 text-sm leading-relaxed",
                                active ? "text-ivory/90" : "text-slate-ink",
                              )}
                            >
                              {item.detail}
                            </p>
                          </motion.button>
                        );
                      })}
                    </div>

                    <p className="mt-8 text-center font-mono text-xs text-slate-ink">
                      Click anywhere on the card to flip back in 3D
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-ink-line py-5 last:border-b-0 md:border-b-0 md:border-l md:px-6 md:py-6 md:first:border-l-0 md:first:pl-0 md:last:pr-0">
      <dt className="eyebrow text-[0.625rem] text-slate-ink">{label}</dt>
      <dd className="mt-2 font-serif text-[1.5rem] leading-[1.15] lg:text-[1.75rem]">{value}</dd>
    </div>
  );
}
