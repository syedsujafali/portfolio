import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  BarChart3,
  Briefcase,
  Cloud,
  Code2,
  Cpu,
  Database,
  HardDrive,
  Layers,
  RefreshCw,
  RotateCw,
  Server,
  ShieldCheck,
  Terminal,
  Workflow,
} from "lucide-react";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { siElasticsearch, siJenkins, siLinux, siMongodb, siPython } from "simple-icons";
import { EASE } from "@/components/animations/easing";
import BlurText from "@/components/library/reactbits/BlurText";
import { ExpertiseBackdrop } from "@/components/visuals/ExpertiseBackdrop";
import { CategoryIcon } from "@/components/visuals/CategoryIcon";
import { experience } from "@/data/experience";
import { categories, type Category, type CategoryId } from "@/data/skills";
import { cn } from "@/lib/utils";

const cardPalettes: Record<
  CategoryId,
  {
    hex: string;
    surface: string;
    slab: string;
    backSurface: string;
    accentText: string;
    accentBg: string;
    ring: string;
    sheen: string;
    floorGlow: string;
  }
> = {
  databases: {
    hex: "#34d399",
    surface: "bg-gradient-to-br from-[#F4FBF7] via-[#EDF7F2] to-[#E2F2EA]",
    slab: "bg-[#0f766e]",
    backSurface: "bg-gradient-to-br from-[#0f766e] to-[#084c47]",
    accentText: "text-[#0f766e]",
    accentBg: "bg-[#0f766e]/10",
    ring: "ring-[#0f766e]/30",
    sheen: "rgba(46, 196, 182, 0.24)",
    floorGlow: "rgba(52, 211, 153, 0.3)",
  },
  cloud: {
    hex: "#38bdf8",
    surface: "bg-gradient-to-br from-[#F3FAFC] via-[#EBF5F9] to-[#DFEEF5]",
    slab: "bg-[#0369a1]",
    backSurface: "bg-gradient-to-br from-[#0369a1] to-[#074569]",
    accentText: "text-[#0369a1]",
    accentBg: "bg-[#0369a1]/10",
    ring: "ring-[#0369a1]/30",
    sheen: "rgba(56, 189, 248, 0.24)",
    floorGlow: "rgba(56, 189, 248, 0.3)",
  },
  automation: {
    hex: "#a78bfa",
    surface: "bg-gradient-to-br from-[#F7F5FD] via-[#EFEBFB] to-[#E5DFF8]",
    slab: "bg-[#4338ca]",
    backSurface: "bg-gradient-to-br from-[#4338ca] to-[#2b2385]",
    accentText: "text-[#4338ca]",
    accentBg: "bg-[#4338ca]/10",
    ring: "ring-[#4338ca]/30",
    sheen: "rgba(167, 139, 250, 0.24)",
    floorGlow: "rgba(167, 139, 250, 0.3)",
  },
  operations: {
    hex: "#ff6b6b",
    surface: "bg-gradient-to-br from-[#FEF6F4] via-[#FBECE9] to-[#F7DFDA]",
    slab: "bg-[#9e3d22]",
    backSurface: "bg-gradient-to-br from-[#9e3d22] to-[#692715]",
    accentText: "text-[#9e3d22]",
    accentBg: "bg-[#9e3d22]/10",
    ring: "ring-[#9e3d22]/30",
    sheen: "rgba(255, 107, 107, 0.22)",
    floorGlow: "rgba(255, 107, 107, 0.28)",
  },
  analytics: {
    hex: "#f4a261",
    surface: "bg-gradient-to-br from-[#FDF9F0] via-[#F9F1DF] to-[#F4E7CA]",
    slab: "bg-[#92400e]",
    backSurface: "bg-gradient-to-br from-[#92400e] to-[#5e2908]",
    accentText: "text-[#92400e]",
    accentBg: "bg-[#92400e]/10",
    ring: "ring-[#92400e]/30",
    sheen: "rgba(244, 162, 97, 0.24)",
    floorGlow: "rgba(244, 162, 97, 0.3)",
  },
};

function BrandSvg({ path, title }: { path: string; title: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0 fill-current" role="img">
      <title>{title}</title>
      <path d={path} />
    </svg>
  );
}

function getSkillIcon(name: string): ReactNode {
  switch (name) {
    case "MongoDB":
    case "MongoDB Atlas":
      return <BrandSvg path={siMongodb.path} title={name} />;
    case "Elasticsearch":
      return <BrandSvg path={siElasticsearch.path} title={name} />;
    case "Python":
    case "Python Automation":
      return <BrandSvg path={siPython.path} title={name} />;
    case "Jenkins":
      return <BrandSvg path={siJenkins.path} title={name} />;
    case "Linux":
      return <BrandSvg path={siLinux.path} title={name} />;
    case "Oracle Database":
    case "Oracle Exadata":
      return <Database className="size-4 shrink-0" />;
    case "Microsoft SQL Server":
    case "SQL":
      return <Server className="size-4 shrink-0" />;
    case "NoSQL":
      return <Layers className="size-4 shrink-0" />;
    case "Amazon Web Services (AWS)":
    case "Microsoft Azure":
      return <Cloud className="size-4 shrink-0" />;
    case "Full-stack Development":
      return <Code2 className="size-4 shrink-0" />;
    case "Database Administration":
    case "Database Management":
      return <Terminal className="size-4 shrink-0" />;
    case "Backup & Recovery Systems":
      return <ShieldCheck className="size-4 shrink-0" />;
    case "RMAN":
      return <HardDrive className="size-4 shrink-0" />;
    case "Replication":
      return <RefreshCw className="size-4 shrink-0" />;
    case "Oracle GoldenGate":
      return <Workflow className="size-4 shrink-0" />;
    case "Microsoft Power BI":
      return <BarChart3 className="size-4 shrink-0" />;
    case "Consulting":
      return <Briefcase className="size-4 shrink-0" />;
    case "Information Technology":
    default:
      return <Cpu className="size-4 shrink-0" />;
  }
}

function getMatchingRoles(category: Category) {
  const matched = experience.filter((role) =>
    role.skills.some((s) => category.items.some((item) => item.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(item.toLowerCase()))),
  );
  return matched.length > 0 ? matched : experience;
}

export function Expertise() {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.45 });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const idx = Math.min(categories.length - 1, Math.max(0, Math.round(latest * (categories.length - 1))));
    setActiveIndex(idx);
  });

  const scrollToCard = useCallback(
    (index: number) => {
      const el = trackRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetY = top + (index / (categories.length - 1)) * scrollable;

      if (reduced) {
        window.scrollTo(0, targetY);
      } else {
        animate(window.scrollY, targetY, {
          duration: 0.85,
          ease: EASE,
          onUpdate: (v) => window.scrollTo(0, v),
        });
      }
    },
    [reduced],
  );

  const activePalette = cardPalettes[categories[activeIndex].id];

  return (
    <section
      ref={trackRef}
      id="expertise"
      aria-labelledby="expertise-title"
      className={cn(
        "relative isolate bg-[#0c1218] text-ivory",
        reduced ? "py-24 lg:py-36" : "min-h-[380vh]",
      )}
    >
      <div className={cn(!reduced && "sticky top-0 flex min-h-svh flex-col justify-center overflow-hidden py-16 lg:py-20")}>
        <ExpertiseBackdrop activeColor={activePalette.hex} />

        <div className="container-x relative z-10">
          {/* Centered Short Header */}
          <div className="text-center">
            <h2 id="expertise-title">
              <BlurText
                text="Technical Expertise."
                animateBy="words"
                delay={65}
                stepDuration={0.7}
                className="justify-center font-serif text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-[-0.02em] text-ivory"
                wordClassName={(word) =>
                  word === "Expertise."
                    ? "italic bg-gradient-to-r from-emerald via-azure to-violet bg-clip-text text-transparent pr-[0.06em]"
                    : undefined
                }
              />
            </h2>
            <p className="eyebrow mt-3 text-[11px] text-silver/80">
              Databases · Cloud · Automation · Operations
            </p>
          </div>

          {/* Sticky Curved Horizontal Orbital 3D Card Stage */}
          {reduced ? (
            <div className="mx-auto mt-12 flex max-w-4xl flex-col gap-8">
              {categories.map((category) => (
                <CardBody key={category.id} category={category} isActive reduced />
              ))}
            </div>
          ) : (
            <div className="relative mx-auto mt-10 h-[30rem] w-full max-w-3xl [perspective:1500px] sm:h-[24.5rem] lg:mt-12 lg:h-[25rem]">
              {/* Dynamic Color-Shifting Floor Glow beneath the active card */}
              <div
                aria-hidden="true"
                style={{ background: `radial-gradient(closest-side, ${activePalette.floorGlow}, transparent)` }}
                className="pointer-events-none absolute -bottom-10 left-1/2 h-24 w-[88%] -translate-x-1/2 blur-2xl transition-[background] duration-700"
              />

              {categories.map((category, index) => (
                <CurvedDeckCard
                  key={category.id}
                  category={category}
                  index={index}
                  total={categories.length}
                  progress={smoothProgress}
                  isActive={activeIndex === index}
                  onSelect={() => scrollToCard(index)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function CurvedDeckCard({
  category,
  index,
  total,
  progress,
  isActive,
  onSelect,
}: {
  category: Category;
  index: number;
  total: number;
  progress: MotionValue<number>;
  isActive: boolean;
  onSelect: () => void;
}) {
  const step = 1 / (total - 1);
  const center = index * step;

  const x = useTransform(
    progress,
    [center - step * 1.4, center - step, center, center + step, center + step * 1.4],
    ["135%", "86%", "0%", "-86%", "-135%"],
  );
  const y = useTransform(
    progress,
    [center - step * 1.4, center - step, center, center + step, center + step * 1.4],
    [130, 62, 0, 62, 130],
  );
  const rotateZ = useTransform(
    progress,
    [center - step * 1.4, center - step, center, center + step, center + step * 1.4],
    [16, 10, 0, -10, -16],
  );
  const rotateY = useTransform(
    progress,
    [center - step * 1.4, center - step, center, center + step, center + step * 1.4],
    [-38, -26, 0, 26, 38],
  );
  const scale = useTransform(
    progress,
    [center - step * 1.4, center - step, center, center + step, center + step * 1.4],
    [0.65, 0.78, 1, 0.78, 0.65],
  );
  const opacity = useTransform(
    progress,
    [center - step * 1.3, center - step, center, center + step, center + step * 1.3],
    [0, 0.36, 1, 0.36, 0],
  );
  const zIndex = useTransform(progress, (p) => Math.round((1 - Math.min(1.5, Math.abs(p - center) / step)) * 20) + 10);

  return (
    <motion.div
      onClick={!isActive ? onSelect : undefined}
      style={{
        x,
        y,
        rotateZ,
        rotateY,
        scale,
        opacity,
        zIndex,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "absolute inset-0 flex items-center justify-center will-change-transform",
        !isActive && "cursor-pointer",
      )}
    >
      <CardBody category={category} isActive={isActive} reduced={false} />
    </motion.div>
  );
}

function CardBody({
  category,
  isActive,
  reduced,
}: {
  category: Category;
  isActive: boolean;
  reduced: boolean;
}) {
  const palette = cardPalettes[category.id];
  const isCompactList = category.items.length <= 4;
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);

  const tiltX = useSpring(useTransform(ny, [-0.5, 0.5], [10, -10]), { stiffness: 200, damping: 20 });
  const tiltY = useSpring(useTransform(nx, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 20 });
  const sheenBg = useMotionTemplate`radial-gradient(360px circle at ${mx}px ${my}px, ${palette.sheen}, transparent 75%)`;

  const roles = getMatchingRoles(category);

  return (
    <motion.article
      onClick={() => isActive && setFlipped((f) => !f)}
      onPointerMove={(e) => {
        if (reduced || !isActive) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        mx.set(px);
        my.set(py);
        nx.set(px / rect.width - 0.5);
        ny.set(py / rect.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(-300);
        my.set(-300);
        nx.set(0);
        ny.set(0);
        setHoveredSkill(null);
      }}
      style={reduced ? undefined : { rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}
      className={cn(
        "relative h-[30rem] w-full [transform-style:preserve-3d] sm:h-[24.5rem] lg:h-[25rem]",
        isActive && "cursor-pointer",
      )}
    >
      {/* 180° Flippable 3D Container */}
      <motion.div
        animate={{ rotateY: flipped && isActive ? 180 : 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {/* 3D Extruded Colored Mid-Slab */}
        <div
          aria-hidden="true"
          style={{ transform: "translateZ(-14px) translateY(7px)" }}
          className={cn("absolute inset-0 rounded-3xl opacity-85 shadow-2xl", palette.slab)}
        />

        {/* FRONT FACE */}
        <div
          style={{ transform: "translateZ(0px)" }}
          className={cn(
            "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-midnight shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] ring-1 [backface-visibility:hidden] [transform-style:preserve-3d] sm:p-10",
            palette.surface,
            palette.ring,
          )}
        >
          {!reduced && (
            <motion.div
              aria-hidden="true"
              style={{ background: sheenBg }}
              className="pointer-events-none absolute inset-0 z-0"
            />
          )}

          <CategoryIcon
            id={category.id}
            className={cn(
              "pointer-events-none absolute -top-6 -right-6 size-44 opacity-[0.07] sm:size-52",
              palette.accentText,
            )}
          />

          {/* Lifted Top Header */}
          <div style={{ transform: "translateZ(22px)" }} className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl", palette.accentBg, palette.accentText)}>
                <CategoryIcon id={category.id} className="size-8" />
              </span>
              <div>
                <p className={cn("eyebrow text-[10px] font-semibold", palette.accentText)}>{category.short}</p>
                <h3 className="mt-1 font-serif text-[2rem] leading-none tracking-[-0.015em] text-midnight sm:text-[2.75rem]">
                  {category.title}
                </h3>
              </div>
            </div>
            <RotateCw aria-hidden="true" className={cn("size-4 shrink-0 opacity-45", palette.accentText)} />
          </div>

          {/* Lifted Skills List */}
          <ul
            style={{ transform: "translateZ(18px)" }}
            className={cn(
              "relative z-10 mt-5 border-t border-midnight/12",
              isCompactList
                ? "flex flex-1 flex-col justify-evenly divide-y divide-midnight/10"
                : "grid grid-cols-1 gap-x-10 pt-2 sm:grid-cols-2",
            )}
          >
            {category.items.map((item) => {
              const dimmed = hoveredSkill !== null && hoveredSkill !== item;
              return (
                <li
                  key={item}
                  onMouseEnter={() => isActive && setHoveredSkill(item)}
                  onMouseLeave={() => setHoveredSkill(null)}
                  className={cn(
                    "group/row flex items-center gap-3.5 transition-opacity duration-200",
                    dimmed ? "opacity-45" : "opacity-100",
                    isCompactList
                      ? "py-2.5"
                      : "border-b border-midnight/10 py-2.5 last:border-b-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0",
                  )}
                >
                  <span className={cn("transition-transform duration-300 group-hover/row:scale-125", palette.accentText)}>
                    {getSkillIcon(item)}
                  </span>
                  <span
                    className={cn(
                      "font-medium text-midnight transition-transform duration-200 group-hover/row:translate-x-0.5",
                      isCompactList ? "text-lg sm:text-[1.2rem]" : "text-[0.9375rem] sm:text-base",
                    )}
                  >
                    {item}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* BACK FACE (180° Flipped — shows where these skills were applied) */}
        <div
          style={{ transform: "rotateY(180deg) translateZ(16px)" }}
          className={cn(
            "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-ivory shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] [backface-visibility:hidden] sm:p-10",
            palette.backSurface,
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow text-[10px] text-ivory/75">Applied Across Roles</p>
              <h3 className="mt-1 font-serif text-[2rem] leading-none text-ivory sm:text-[2.6rem]">{category.title}</h3>
            </div>
            <RotateCw aria-hidden="true" className="size-4 shrink-0 text-ivory/60" />
          </div>

          <ul className="mt-4 flex flex-1 flex-col justify-evenly divide-y divide-white/15 border-t border-white/15">
            {roles.map((role) => (
              <li key={role.id} className="flex items-baseline justify-between gap-4 py-2.5">
                <div>
                  <p className="font-serif text-xl leading-tight text-ivory sm:text-2xl">
                    {role.id === "gaman" ? "GAMAN Software Solutions" : role.company}
                  </p>
                  <p className="mt-0.5 text-xs text-ivory/75">{role.position}</p>
                </div>
                <span className="eyebrow shrink-0 text-[10px] text-ivory/80 tabular-nums">
                  {role.start[0]} – {role.end ? role.end[0] : "Present"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.article>
  );
}
