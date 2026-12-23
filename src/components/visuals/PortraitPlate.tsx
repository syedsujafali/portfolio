import { motion } from "motion/react";
import { EASE } from "@/components/animations/easing";
import { Monogram } from "@/components/visuals/Monogram";
import { profile } from "@/data/profile";

/* Picks up src/assets/portrait.{jpg,png,webp…} automatically — see src/assets/README.txt */
const portraits = import.meta.glob("../../assets/portrait.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  import: "default",
}) as Record<string, string>;
const portrait = Object.values(portraits)[0];

const corners = ["-top-2.5 -left-2.5", "-top-2.5 -right-2.5", "-bottom-2.5 -left-2.5", "-bottom-2.5 -right-2.5"];

export function PortraitPlate({ ready }: { ready: boolean }) {
  return (
    <figure className="relative mx-auto w-full max-w-sm sm:max-w-md lg:mr-0 lg:max-w-[min(100%,calc((100svh-18.5rem)*0.8))] lg:min-w-[17rem]">
      <div className="relative">
        {corners.map((position, index) => {
          const cornerTone = ["bg-coral/80", "bg-azure/80", "bg-violet/80", "bg-gold/80"][index];
          return (
            <span key={position} aria-hidden="true" className={`absolute z-10 size-5 ${position}`}>
              <span className={`absolute top-1/2 left-0 h-px w-full ${cornerTone}`} />
              <span className={`absolute top-0 left-1/2 h-full w-px ${cornerTone}`} />
            </span>
          );
        })}

        <motion.div
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={ready ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
          transition={{ duration: 1.5, ease: EASE, delay: 0.35 }}
          className="relative aspect-[4/5] overflow-hidden bg-graphite"
        >
          {portrait ? (
            <motion.img
              src={portrait}
              alt={`Portrait of ${profile.name}`}
              width={1000}
              height={1250}
              fetchPriority="high"
              decoding="async"
              initial={{ scale: 1.14 }}
              animate={ready ? { scale: 1 } : undefined}
              transition={{ duration: 2, ease: EASE, delay: 0.35 }}
              className="h-full w-full object-cover object-[50%_20%] transition-[filter] duration-700 hover:brightness-105"
            />
          ) : (
            <MonogramPlate />
          )}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 border border-ivory/15" />
        </motion.div>
      </div>

      <motion.figcaption
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.1 }}
        className="mt-5 flex items-start justify-between gap-4"
      >
        <div>
          <p className="font-serif text-2xl leading-none">{profile.name}</p>
          <p className="eyebrow mt-2 text-silver">
            {profile.role} — {profile.organization}
          </p>
        </div>
        <p className="eyebrow shrink-0 text-right text-silver">
          Hyderabad
          <br />
          India
        </p>
      </motion.figcaption>
    </figure>
  );
}

/* Shown until a photograph is supplied: a typographic plate, never a stand-in face. */
function MonogramPlate() {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_15%_0%,rgb(46_196_182/0.20),transparent_55%),radial-gradient(90%_70%_at_100%_100%,rgb(255_107_107/0.16),transparent_60%),radial-gradient(70%_60%_at_50%_50%,rgb(167_139_250/0.10),transparent_65%)]" />

      {/* slow concentric rings, like platters seen from above */}
      <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <g stroke="rgb(251 248 242 / 0.1)">
          {[62, 104, 146, 188, 230].map((radius) => (
            <circle key={radius} cx="200" cy="236" r={radius} />
          ))}
          <path d="M200 0V500M0 236H400" />
        </g>
        <g className="origin-[200px_236px] animate-[spin_90s_linear_infinite] motion-reduce:animate-none">
          <rect x="196" y="86" width="8" height="8" fill="#f4a261" />
          <circle cx="200" cy="236" r="146" stroke="#ff6b6b" strokeOpacity="0.6" strokeDasharray="120 800" />
        </g>
        <g className="origin-[200px_236px] animate-[spin_140s_linear_infinite_reverse] motion-reduce:animate-none">
          <rect x="197" y="45" width="6" height="6" fill="#2ec4b6" />
          <circle cx="200" cy="236" r="188" stroke="#a78bfa" strokeOpacity="0.55" strokeDasharray="70 1200" />
        </g>
      </svg>

      <div className="eyebrow absolute inset-x-5 top-5 flex justify-between text-silver/80">
        <span>Fig. 01</span>
        <span>Hyd · In</span>
      </div>

      <div className="absolute inset-x-0 top-[47.2%] flex -translate-y-1/2 justify-center">
        <Monogram className="w-[68%] text-ivory drop-shadow-[0_12px_40px_rgb(17_15_26/0.9)]" />
      </div>

      <div className="eyebrow absolute inset-x-5 bottom-5 flex justify-between gap-2 text-silver/80">
        <span>17.385° N</span>
        <span aria-hidden="true" className="mt-2 h-px flex-1 bg-line" />
        <span>78.487° E</span>
      </div>
    </div>
  );
}
