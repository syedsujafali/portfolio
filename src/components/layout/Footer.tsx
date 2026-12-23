import { ArrowUp, ArrowUpRight, Globe, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { Monogram } from "@/components/visuals/Monogram";
import { navItems, profile } from "@/data/profile";
import { useZonedTime } from "@/lib/hooks";

export function Footer() {
  const time = useZonedTime(profile.timeZone);
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-[#0b0d17] text-ivory">
      {/* Top gradient hairline divider */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-violet/45 to-transparent"
      />

      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-violet/[0.07] blur-3xl"
      />

      <div className="container-x relative z-10 pt-16 pb-10 lg:pt-24 lg:pb-12">
        {/* Top Row: Identity + Quick Actions */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-12 lg:flex-row lg:items-center">
          <div className="flex items-start gap-5">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/[0.03] shadow-inner">
              <Monogram className="size-12" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-serif text-3xl leading-none tracking-tight text-ivory sm:text-4xl">
                  {profile.name}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-emerald uppercase">
                  <span className="size-1.5 rounded-full bg-emerald animate-pulse" />
                  {profile.role} · {profile.organization}
                </span>
              </div>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-silver">
                {profile.footerDiscipline} — architecting reliable SQL, NoSQL & enterprise replication systems.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-ivory transition-all duration-300 hover:-translate-y-0.5 hover:border-azure/50 hover:bg-azure/10"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="size-4 text-azure transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-medium text-midnight transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald hover:text-midnight active:scale-95"
            >
              <span>Back to Top</span>
              <ArrowUp className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Middle Grid: Navigation, Core Stack & Location */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:py-14">
          {/* Navigation */}
          <nav aria-label="Footer navigation" className="lg:col-span-4">
            <p className="eyebrow text-[11px] text-silver/70">Navigation</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="group inline-flex items-center gap-2 text-sm text-ivory/80 transition-colors hover:text-ivory"
                  >
                    <span className="size-1 rounded-full bg-white/25 transition-colors group-hover:bg-emerald" />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Core Technologies */}
          <div className="lg:col-span-4">
            <p className="eyebrow text-[11px] text-silver/70">Core Ecosystems</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {profile.coreStack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-ivory/85 transition-colors hover:border-white/25"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          {/* Location & Live Time */}
          <div className="lg:col-span-4 lg:text-right">
            <p className="eyebrow text-[11px] text-silver/70">Location & Time</p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-ivory lg:justify-end">
              <MapPin className="size-4 text-coral" />
              <span>{profile.location}</span>
            </p>
            <p className="mt-1.5 flex items-center gap-2 font-mono text-xs text-silver tabular-nums lg:justify-end">
              <Globe className="size-3.5 text-azure" />
              <span>
                {profile.coordinates} · {time || "—"} IST
              </span>
            </p>
          </div>
        </div>

        {/* Bottom Oversized Signature */}
        <motion.div
          initial={{ opacity: 0.7 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="select-none border-t border-white/10 pt-8 pb-4"
        >
          <svg aria-hidden="true" viewBox="0 0 1000 150" className="block w-full">
            <defs>
              <linearGradient id="footer-wordmark" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.28" />
                <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#fb7185" stopOpacity="0.28" />
              </linearGradient>
            </defs>
            <text
              x="8"
              y="130"
              textLength="984"
              lengthAdjust="spacingAndGlyphs"
              fontSize="165"
              fill="url(#footer-wordmark)"
              className="font-serif italic tracking-tight"
            >
              {profile.name}
            </text>
          </svg>
        </motion.div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-silver/75 sm:flex-row">
          <p>
            © {year} {profile.name}. All rights reserved.
          </p>
          <p>{profile.discipline}</p>
        </div>
      </div>
    </footer>
  );
}
