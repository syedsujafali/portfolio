import { motion, useReducedMotion } from "motion/react";
import { siWipro } from "simple-icons";

export type OfficeStageId = "gaman" | "formidium" | "birlasoft" | "wipro";

const stageMeta: Record<
  OfficeStageId,
  {
    accent: string;
    glow: string;
    wallBg: string;
    windowSky: string;
    signLabel: string;
    levelLabel: string;
    deskBadge: string;
  }
> = {
  gaman: {
    accent: "#f4a261",
    glow: "rgba(244, 162, 97, 0.22)",
    wallBg: "#1b1d2e",
    windowSky: "#252942",
    signLabel: "GAMAN SOFTWARE",
    levelLabel: "01 · Foundation · Hybrid Studio",
    deskBadge: "SQL & NoSQL · 1st Workstation",
  },
  formidium: {
    accent: "#a78bfa",
    glow: "rgba(167, 139, 250, 0.24)",
    wallBg: "#191830",
    windowSky: "#1f2247",
    signLabel: "FORMIDIUM",
    levelLabel: "02 · Promotion · DBA Team Lead",
    deskBadge: "Remote Cloud Command · Dual Display",
  },
  birlasoft: {
    accent: "#ff6b6b",
    glow: "rgba(255, 107, 107, 0.24)",
    wallBg: "#1d1624",
    windowSky: "#261e35",
    signLabel: "BIRLASOFT",
    levelLabel: "03 · Enterprise · Lead DBA",
    deskBadge: "Exadata & Automation · Triple Display",
  },
  wipro: {
    accent: "#34d399",
    glow: "rgba(52, 211, 153, 0.28)",
    wallBg: "#111b24",
    windowSky: "#142634",
    signLabel: "WIPRO",
    levelLabel: "04 · Present · Senior Software Consultant",
    deskBadge: "Currently Working Here · GoldenGate & MongoDB",
  },
};

/**
 * Illustrated interactive SVG office scene that evolves with Atif's career:
 * - GAMAN (2015–2021): Studio desk, 1 monitor + laptop, plant
 * - Formidium (2021–2022): Remote cloud command desk, dual monitors, cloud board
 * - Birlasoft (2021–2023): Enterprise glass tower, triple monitors, server rack
 * - Wipro (2022–Present): Executive engineering suite, live GoldenGate screens, glowing Present beacon
 */
export function OfficeScene({ stage }: { stage: OfficeStageId }) {
  const reduced = useReducedMotion();
  const meta = stageMeta[stage];
  const isLeadOrHigher = stage !== "gaman";
  const isEnterpriseOrHigher = stage === "birlasoft" || stage === "wipro";
  const isCurrent = stage === "wipro";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0f111d] shadow-2xl">
      {/* Ambient top glow synced to company */}
      <div
        aria-hidden="true"
        style={{ background: `radial-gradient(65% 55% at 50% 10%, ${meta.glow}, transparent 75%)` }}
        className="pointer-events-none absolute inset-0 transition-[background] duration-700"
      />

      {/* Top HUD bar inside the office viewport */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/30 px-5 py-3 backdrop-blur-md">
        <span className="eyebrow text-[10px]" style={{ color: meta.accent }}>
          {meta.levelLabel}
        </span>

        {isCurrent ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald/45 bg-emerald/15 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald" />
            Present · Active Role
          </span>
        ) : (
          <span className="eyebrow text-[10px] text-silver/70">{meta.deskBadge}</span>
        )}
      </div>

      {/* Illustrated Office Environment */}
      <svg
        viewBox="0 0 720 380"
        role="img"
        aria-label={`Illustrated office environment for ${meta.signLabel}`}
        className="relative z-10 block h-auto w-full select-none"
      >
        <defs>
          <linearGradient id="desk-surface" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262a3d" />
            <stop offset="100%" stopColor="#181b28" />
          </linearGradient>
          <linearGradient id="screen-glow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={meta.accent} stopOpacity="0.32" />
            <stop offset="100%" stopColor="#2ec4b6" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Back Wall & Floor */}
        <rect x="0" y="0" width="720" height="285" fill={meta.wallBg} />
        <rect x="0" y="285" width="720" height="95" fill="#10121c" />
        <line x1="0" y1="285" x2="720" y2="285" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

        {/* Architectural Window (grows larger as career progresses) */}
        <g>
          <rect
            x={isEnterpriseOrHigher ? 420 : 460}
            y={isEnterpriseOrHigher ? 28 : 42}
            width={isEnterpriseOrHigher ? 260 : 210}
            height={isEnterpriseOrHigher ? 190 : 150}
            rx="4"
            fill={meta.windowSky}
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.5"
          />
          {/* City skyline silhouette in window */}
          <path
            d="M460 192V145h24v-22h28v32h18v-40h30v28h22v-18h28v67Z"
            fill="rgba(255,255,255,0.05)"
          />
          {/* Glowing stars / city lights */}
          <circle cx="495" cy="82" r="1.4" fill="#fbf8f2" opacity="0.5" />
          <circle cx="555" cy="68" r="1.6" fill={meta.accent} opacity="0.65" />
          <circle cx="620" cy="95" r="1.3" fill="#fbf8f2" opacity="0.45" />
          {/* Window mullions */}
          <line
            x1={isEnterpriseOrHigher ? 550 : 565}
            y1={isEnterpriseOrHigher ? 28 : 42}
            x2={isEnterpriseOrHigher ? 550 : 565}
            y2={isEnterpriseOrHigher ? 218 : 192}
            stroke="rgba(255,255,255,0.1)"
          />
        </g>

        {/* Company Wall Sign */}
        <g transform="translate(54, 48)">
          <rect
            x="0"
            y="0"
            width={isCurrent ? 210 : 260}
            height="58"
            rx="6"
            fill="rgba(10,12,20,0.72)"
            stroke={meta.accent}
            strokeOpacity="0.45"
          />
          {isCurrent && (
            <g transform="translate(18, 13) scale(1.3)">
              <path d={siWipro.path} fill={meta.accent} />
            </g>
          )}
          <text
            x={isCurrent ? 64 : 20}
            y="36"
            fill="#fbf8f2"
            fontSize="18"
            fontFamily="Geist Mono, monospace"
            fontWeight="600"
            letterSpacing="2"
          >
            {meta.signLabel}
          </text>
        </g>

        {/* Server Rack / Cloud Status Board (evolves with seniority) */}
        {isLeadOrHigher && (
          <g transform="translate(54, 132)">
            <rect x="0" y="0" width="96" height="145" rx="4" fill="#131625" stroke="rgba(255,255,255,0.12)" />
            {[16, 42, 68, 94, 120].map((ry, idx) => (
              <g key={ry}>
                <rect x="10" y={ry} width="76" height="16" rx="2" fill="#1d2236" />
                <motion.circle
                  cx="20"
                  cy={ry + 8}
                  r="2.4"
                  fill={idx % 2 === 0 ? meta.accent : "#2ec4b6"}
                  animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
                  transition={{ duration: 1.8 + idx * 0.3, repeat: Infinity }}
                />
                <line x1="30" y1={ry + 8} x2="76" y2={ry + 8} stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
              </g>
            ))}
          </g>
        )}

        {/* Potted Office Plant */}
        <g transform="translate(625, 222)">
          <path d="M8 34h26l-4 28H12Z" fill="#2c3148" />
          <path d="M21 34c-6-14-16-18-16-18s12-2 16 10c4-14 16-14 16-14s-6 10-16 22Z" fill="#34d399" opacity="0.6" />
        </g>

        {/* Executive Desk */}
        <rect x="175" y="246" width="380" height="14" rx="3" fill="url(#desk-surface)" stroke="rgba(255,255,255,0.14)" />
        <rect x="195" y="260" width="12" height="72" fill="#181b28" />
        <rect x="523" y="260" width="12" height="72" fill="#181b28" />

        {/* Desk Lamp (warm glow on senior/present roles) */}
        {isEnterpriseOrHigher && (
          <g transform="translate(495, 188)">
            <path d="M18 58V22L6 8" stroke="#64748b" strokeWidth="2.5" fill="none" />
            <polygon points="0,12 16,4 12,18" fill={meta.accent} opacity="0.85" />
            <ellipse cx="4" cy="36" rx="28" ry="18" fill={meta.accent} opacity="0.08" />
          </g>
        )}

        {/* Monitors — 1 (GAMAN) -> 2 (Formidium) -> 3 (Birlasoft / Wipro) */}
        {/* Center Main Monitor */}
        <g transform="translate(310, 168)">
          <rect x="0" y="0" width="106" height="66" rx="4" fill="#0d101a" stroke={meta.accent} strokeOpacity="0.65" strokeWidth="1.5" />
          <rect x="5" y="5" width="96" height="56" rx="2" fill="url(#screen-glow)" />
          {/* Code / DB query lines */}
          <line x1="14" y1="18" x2="62" y2="18" stroke={meta.accent} strokeWidth="2.2" />
          <line x1="14" y1="28" x2="84" y2="28" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
          <line x1="14" y1="38" x2="70" y2="38" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          <line x1="14" y1="48" x2="50" y2="48" stroke="#2ec4b6" strokeWidth="2" />
          {/* Stand */}
          <rect x="48" y="66" width="10" height="12" fill="#334155" />
          <rect x="36" y="76" width="34" height="3" rx="1.5" fill="#475569" />
        </g>

        {/* Left Monitor (Formidium, Birlasoft, Wipro) */}
        {isLeadOrHigher && (
          <g transform="translate(226, 178) skewY(6)">
            <rect x="0" y="0" width="76" height="54" rx="3" fill="#0d101a" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
            <rect x="4" y="4" width="68" height="46" rx="2" fill="url(#screen-glow)" />
            <circle cx="24" cy="26" r="10" fill="none" stroke={meta.accent} strokeWidth="1.8" />
            <line x1="42" y1="20" x2="64" y2="20" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
            <line x1="42" y1="30" x2="60" y2="30" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          </g>
        )}

        {/* Right Monitor (Birlasoft, Wipro) */}
        {isEnterpriseOrHigher && (
          <g transform="translate(424, 184) skewY(-6)">
            <rect x="0" y="0" width="76" height="54" rx="3" fill="#0d101a" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
            <rect x="4" y="4" width="68" height="46" rx="2" fill="url(#screen-glow)" />
            <path d="M12 38 L24 24 L36 30 L50 14 L62 20" fill="none" stroke={meta.accent} strokeWidth="2" />
          </g>
        )}

        {/* Employee Working at the Desk (subtle breathing / typing motion) */}
        <motion.g
          animate={reduced ? undefined : { y: [0, -1.5, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Ergonomic Chair Back */}
          <rect x="336" y="218" width="54" height="62" rx="12" fill="#1e2233" stroke="rgba(255,255,255,0.12)" />
          {/* Chair Base */}
          <line x1="363" y1="280" x2="363" y2="318" stroke="#475569" strokeWidth="4" />
          <path d="M335 322h56" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />

          {/* Employee Torso & Shoulders */}
          <path
            d="M334 252c0-18 12-28 29-28s29 10 29 28v16h-58Z"
            fill={isCurrent ? "#0f766e" : isEnterpriseOrHigher ? "#334155" : "#475569"}
          />
          {/* Employee Head */}
          <circle cx="363" cy="198" r="17" fill="#e2b89b" />
          {/* Hair */}
          <path d="M346 196c0-11 8-18 17-18s17 7 17 18c-3-6-10-8-17-8s-14 2-17 8Z" fill="#1a1826" />
          {/* Typing Hands on Keyboard */}
          <motion.circle
            cx="346"
            cy="246"
            r="4.5"
            fill="#e2b89b"
            animate={reduced ? undefined : { x: [0, 3, 0] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
          <motion.circle
            cx="380"
            cy="246"
            r="4.5"
            fill="#e2b89b"
            animate={reduced ? undefined : { x: [0, -3, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: 0.35 }}
          />
        </motion.g>

        {/* Coffee Mug on Desk */}
        <g transform="translate(212, 232)">
          <rect x="0" y="0" width="12" height="14" rx="2" fill="#fbf8f2" opacity="0.85" />
          <path d="M12 3c3 0 3 7 0 7" fill="none" stroke="#fbf8f2" strokeWidth="1.5" opacity="0.85" />
        </g>
      </svg>
    </div>
  );
}
