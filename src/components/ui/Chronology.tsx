import { motion } from "motion/react";
import { EASE } from "@/components/animations/easing";
import { experience, type Position, type YearMonth } from "@/data/experience";
import { cn } from "@/lib/utils";

const FIRST_YEAR = 2015;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const toDecimal = ([year, month]: YearMonth) => year + (month - 1) / 12;
const short = ([year, month]: YearMonth) => `${MONTHS[month - 1]} ${year}`;
const period = (role: Position) => `${short(role.start)} – ${role.end ? short(role.end) : "Present"}`;

/**
 * Every role drawn against the same time axis, like validity intervals in a
 * temporal table. Overlapping periods are shown exactly as listed.
 */
export function Chronology() {
  const now = new Date();
  const today = now.getFullYear() + now.getMonth() / 12;
  const lastTick = now.getFullYear() + 1;
  const span = lastTick - FIRST_YEAR;
  const at = (value: number) => ((value - FIRST_YEAR) / span) * 100;
  const years = Array.from({ length: span + 1 }, (_, index) => FIRST_YEAR + index);

  return (
    <figure className="border-y border-line py-8" aria-labelledby="chronology-caption">
      <figcaption id="chronology-caption" className="eyebrow flex flex-wrap justify-between gap-x-6 gap-y-1 text-silver">
        <span>At a glance</span>
        <span>Periods as listed on profile</span>
      </figcaption>

      <div className="relative mt-7">
        {/* year grid */}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 left-[6.75rem] md:left-52">
          {years.map((year, index) => (
            <span
              key={year}
              className={cn("absolute top-0 bottom-6 w-px bg-white/[0.06]", index % 2 === 1 && "max-md:hidden")}
              style={{ left: `${at(year)}%` }}
            />
          ))}
        </div>

        <ul className="relative">
          {experience.map((role, index) => {
            const start = at(toDecimal(role.start));
            const end = role.end ? at(toDecimal(role.end) + 1 / 12) : at(today + 1 / 12);
            return (
              <li key={role.id} className="group grid grid-cols-[6.75rem_minmax(0,1fr)] items-center md:grid-cols-[13rem_minmax(0,1fr)]">
                <a href={`#role-${role.id}`} className="block py-2.5 pr-3">
                  <span className="block truncate text-sm text-ivory group-hover:text-gold">
                    {role.id === "gaman" ? "GAMAN" : role.company}
                  </span>
                  <span className="mt-0.5 hidden font-mono text-[0.6875rem] text-silver md:block">{period(role)}</span>
                  <span className="mt-0.5 block font-mono text-[0.625rem] text-silver md:hidden">
                    {role.start[0]}–{role.end ? role.end[0] : "now"}
                  </span>
                </a>
                <span aria-hidden="true" className="relative block h-10">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, ease: EASE, delay: 0.15 + index * 0.12 }}
                    className={cn(
                      "absolute top-1/2 h-2.5 origin-left -translate-y-1/2 transition-colors duration-500",
                      role.end
                        ? [
                            "border border-azure/60 bg-azure/20 group-hover:border-azure group-hover:bg-azure/45",
                            "border border-violet/60 bg-violet/20 group-hover:border-violet group-hover:bg-violet/45",
                            "border border-coral/60 bg-coral/20 group-hover:border-coral group-hover:bg-coral/45",
                          ][index % 3]
                        : "bg-gradient-to-r from-emerald via-azure to-gold",
                    )}
                    style={{ left: `${start}%`, width: `${end - start}%` }}
                  />
                  {!role.end && (
                    <span
                      className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-midnight bg-ivory"
                      style={{ left: `${end}%` }}
                    />
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        <div aria-hidden="true" className="relative ml-[6.75rem] h-5 md:ml-52">
          {years.map((year, index) => (
            <span
              key={year}
              className={cn(
                "absolute top-1 -translate-x-1/2 font-mono text-[0.625rem] text-silver/80 tabular-nums",
                index % 4 !== 0 && "max-md:hidden",
                index === 0 && "translate-x-0",
                index === years.length - 1 && "-translate-x-full",
              )}
              style={{ left: `${at(year)}%` }}
            >
              {year}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
