import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useState, type ReactNode } from "react";
import { siElasticsearch, siJenkins, siLinux, siMongodb, siPython } from "simple-icons";
import { EASE } from "@/components/animations/easing";
import { cn } from "@/lib/utils";

type SkillCube = {
  id: string;
  label: string;
  glossaryKey: string;
  accentHex: string;
  textClass: string;
  borderClass: string;
  /** Viewport position across the whole hero section (desktop & mobile) */
  x: string;
  y: string;
  mobileX?: string;
  mobileY?: string;
  /** Initial 3D orientation + rotation speed */
  spinDuration: number;
  floatDuration: number;
  delay: number;
  hideOnMobile?: boolean;
  icon: ReactNode;
};

function BrandIcon({ path, title }: { path: string; title: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8 fill-current" role="img">
      <title>{title}</title>
      <path d={path} />
    </svg>
  );
}

const skillCubes: SkillCube[] = [
  {
    id: "mongodb",
    label: "MongoDB",
    glossaryKey: "MongoDB",
    accentHex: "#00ED64",
    textClass: "text-[#00ED64]",
    borderClass: "border-[#00ED64]/45",
    x: "76%",
    y: "20%",
    mobileX: "80%",
    mobileY: "16%",
    spinDuration: 16,
    floatDuration: 5.2,
    delay: 0,
    icon: <BrandIcon path={siMongodb.path} title="MongoDB" />,
  },
  {
    id: "oracle",
    label: "Oracle DB",
    glossaryKey: "Oracle Database",
    accentHex: "#FF5733",
    textClass: "text-[#FF5733]",
    borderClass: "border-[#FF5733]/45",
    x: "56%",
    y: "14%",
    mobileX: "20%",
    mobileY: "18%",
    spinDuration: 19,
    floatDuration: 6.1,
    delay: 0.4,
    icon: (
      /* Oracle iconic capsule mark */
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.6">
        <rect x="2.5" y="7" width="19" height="10" rx="5" />
      </svg>
    ),
  },
  {
    id: "sqlserver",
    label: "SQL Server",
    glossaryKey: "Microsoft SQL Server",
    accentHex: "#2EC4B6",
    textClass: "text-[#2EC4B6]",
    borderClass: "border-[#2EC4B6]/45",
    x: "88%",
    y: "46%",
    spinDuration: 18,
    floatDuration: 5.6,
    delay: 0.8,
    hideOnMobile: true,
    icon: (
      /* SQL Server database + query mark */
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5.5" rx="7" ry="2.5" />
        <path d="M5 5.5v13c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-13" />
        <path d="M5 12c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5" />
      </svg>
    ),
  },
  {
    id: "elasticsearch",
    label: "Elasticsearch",
    glossaryKey: "Elasticsearch",
    accentHex: "#FEC514",
    textClass: "text-[#FEC514]",
    borderClass: "border-[#FEC514]/45",
    x: "12%",
    y: "52%",
    spinDuration: 21,
    floatDuration: 5.8,
    delay: 0.3,
    hideOnMobile: true,
    icon: <BrandIcon path={siElasticsearch.path} title="Elasticsearch" />,
  },
  {
    id: "python",
    label: "Python",
    glossaryKey: "Python Automation",
    accentHex: "#4B8BBE",
    textClass: "text-[#60A5FA]",
    borderClass: "border-[#60A5FA]/45",
    x: "82%",
    y: "76%",
    mobileX: "78%",
    mobileY: "84%",
    spinDuration: 17,
    floatDuration: 6.3,
    delay: 0.6,
    icon: <BrandIcon path={siPython.path} title="Python" />,
  },
  {
    id: "jenkins",
    label: "Jenkins",
    glossaryKey: "Jenkins",
    accentHex: "#D33833",
    textClass: "text-[#F87171]",
    borderClass: "border-[#F87171]/45",
    x: "54%",
    y: "80%",
    spinDuration: 20,
    floatDuration: 5.5,
    delay: 1.0,
    hideOnMobile: true,
    icon: <BrandIcon path={siJenkins.path} title="Jenkins" />,
  },
  {
    id: "linux",
    label: "Linux",
    glossaryKey: "Linux",
    accentHex: "#FCC624",
    textClass: "text-[#FBBF24]",
    borderClass: "border-[#FBBF24]/45",
    x: "26%",
    y: "82%",
    mobileX: "22%",
    mobileY: "83%",
    spinDuration: 22,
    floatDuration: 6.0,
    delay: 0.5,
    icon: <BrandIcon path={siLinux.path} title="Linux" />,
  },
  {
    id: "azure",
    label: "AWS / Azure",
    glossaryKey: "Microsoft Azure",
    accentHex: "#A78BFA",
    textClass: "text-[#A78BFA]",
    borderClass: "border-[#A78BFA]/45",
    x: "14%",
    y: "18%",
    spinDuration: 19,
    floatDuration: 5.9,
    delay: 0.9,
    hideOnMobile: true,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8 fill-current">
        <path d="M13.05 4.24 6.56 18.05a.5.5 0 0 0 .45.71h4.18l3.7-7.79-1.84-6.73Zm1.49.76-1.23 5.29 4.53 8.47h4.66a.5.5 0 0 0 .44-.74L14.54 5Z" />
      </svg>
    ),
  },
];

const CUBE_HALF = 38; // 76px cube -> 38px half-size

export function FloatingSkills3D({ ready }: { ready: boolean }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={ready ? { opacity: 1 } : undefined}
      transition={{ duration: 1.2, ease: EASE, delay: 0.5 }}
      className="pointer-events-none absolute inset-0 -z-20 overflow-hidden [perspective:1400px]"
    >
      {skillCubes.map((cube) => (
        <SkillCubeItem key={cube.id} cube={cube} reduced={!!reduced} />
      ))}
    </motion.div>
  );
}

function SkillCubeItem({ cube, reduced }: { cube: SkillCube; reduced: boolean }) {
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [22, -22]), { stiffness: 240, damping: 20 });
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-22, 22]), { stiffness: 240, damping: 20 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    setHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const faceBase = cn(
    "absolute inset-0 flex items-center justify-center rounded-[4px] border transition-colors duration-300 [backface-visibility:visible]",
    hovered ? cube.borderClass : "border-white/30",
  );

  const faceTransforms = [
    `rotateY(0deg) translateZ(${CUBE_HALF}px)`,
    `rotateY(180deg) translateZ(${CUBE_HALF}px)`,
    `rotateY(90deg) translateZ(${CUBE_HALF}px)`,
    `rotateY(-90deg) translateZ(${CUBE_HALF}px)`,
    `rotateX(90deg) translateZ(${CUBE_HALF}px)`,
    `rotateX(-90deg) translateZ(${CUBE_HALF}px)`,
  ];

  return (
    <motion.div
      style={
        {
          "--cube-x": cube.x,
          "--cube-y": cube.y,
          "--cube-mx": cube.mobileX ?? cube.x,
          "--cube-my": cube.mobileY ?? cube.y,
        } as React.CSSProperties
      }
      animate={reduced ? undefined : { y: [-12, 12, -12] }}
      transition={{ duration: cube.floatDuration, repeat: Infinity, ease: "easeInOut", delay: cube.delay }}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        "pointer-events-auto absolute left-[var(--cube-mx)] top-[var(--cube-my)] flex size-24 -translate-x-1/2 -translate-y-1/2 scale-[0.76] items-center justify-center [transform-style:preserve-3d] md:left-[var(--cube-x)] md:top-[var(--cube-y)] md:size-28 md:scale-100",
        cube.hideOnMobile && "hidden md:flex",
      )}
    >
      <motion.a
        href="#expertise"
        aria-label={cube.label}
        whileHover={reduced ? undefined : { scale: 1.18 }}
        whileTap={reduced ? undefined : { scale: 0.94 }}
        style={reduced ? undefined : { rotateX: hovered ? tiltX : 0, rotateY: hovered ? tiltY : 0, transformStyle: "preserve-3d" }}
        className={cn(
          "relative block size-[76px] cursor-pointer transition-opacity duration-300 will-change-transform [transform-style:preserve-3d] focus-visible:outline-none",
          hovered ? "opacity-100" : "opacity-80",
        )}
      >
        {/* Continuously rotating true 6-face 3D cube */}
        <motion.div
          animate={
            reduced
              ? undefined
              : hovered
                ? { rotateX: -10, rotateY: 16 }
                : { rotateX: [18, 378], rotateY: [25, 385] }
          }
          transition={
            hovered
              ? { duration: 0.4, ease: EASE }
              : { duration: cube.spinDuration, repeat: Infinity, ease: "linear" }
          }
          className="relative size-full will-change-transform [transform-style:preserve-3d]"
        >
          {faceTransforms.map((transform, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              style={{
                transform,
                background: hovered
                  ? `radial-gradient(circle at 50% 50%, ${cube.accentHex}55, #110f1a 78%)`
                  : `radial-gradient(circle at 50% 50%, ${cube.accentHex}1c, rgba(17, 15, 26, 0.78) 85%)`,
                boxShadow: hovered && idx === 0 ? `0 0 32px ${cube.accentHex}88` : undefined,
              }}
              className={faceBase}
            >
              <span className={cn(cube.textClass, !hovered && idx > 3 && "opacity-75")}>{cube.icon}</span>
            </span>
          ))}
        </motion.div>
      </motion.a>
    </motion.div>
  );
}
