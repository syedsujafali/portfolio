import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { EASE } from "@/components/animations/easing";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Button } from "@/components/ui/button";
import { Monogram } from "@/components/visuals/Monogram";
import { navItems, profile } from "@/data/profile";
import { useActiveSection } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const sectionIds = navItems.map((item) => item.id);

export function Navbar({ ready }: { ready: boolean }) {
  const active = useActiveSection(sectionIds);
  const { scrollY, scrollYProgress } = useScroll();
  const [solid, setSolid] = useState(false);

  useMotionValueEvent(scrollY, "change", (value) => setSolid(value > 16));

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={ready ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 1, ease: EASE, delay: 0.3 }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-500",
        solid ? "border-line bg-midnight/[0.98]" : "border-transparent",
      )}
    >
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6 lg:h-20">
        <a href="#home" className="group flex items-center gap-3.5" aria-label={`${profile.name} — back to top`}>
          <span className="grid size-10 place-items-center border border-ivory/25 transition-colors duration-500 group-hover:border-gold/70">
            <Monogram className="size-10" />
          </span>
          <span className="hidden text-sm font-medium tracking-[-0.005em] sm:block">{profile.name}</span>
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "group relative block px-3 py-2 text-[13px] transition-colors duration-300 xl:px-4",
                      isActive ? "text-ivory" : "text-silver hover:text-ivory",
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0.5 h-px origin-right scale-x-0 bg-ivory/45 transition-transform duration-500 ease-luxe group-hover:origin-left group-hover:scale-x-100 xl:inset-x-4"
                    />
                    {isActive && (
                      <motion.span
                        aria-hidden="true"
                        layoutId="nav-marker"
                        transition={{ duration: 0.6, ease: EASE }}
                        className="absolute inset-x-3 bottom-0.5 h-px bg-gradient-to-r from-azure via-violet to-coral xl:inset-x-4"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="hidden lg:inline-flex">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
              <ArrowUpRight className="transition-transform duration-500 ease-luxe group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
          <MobileNavigation active={active} />
        </div>
      </div>

      <motion.span
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-gradient-to-r from-azure via-violet via-50% to-coral"
      />
    </motion.header>
  );
}
