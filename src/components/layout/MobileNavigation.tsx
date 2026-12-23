import { motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { EASE } from "@/components/animations/easing";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navItems, profile } from "@/data/profile";
import { scrollToSection } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export function MobileNavigation({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const destination = useRef<string | null>(null);

  const go = (id: string) => (event: MouseEvent) => {
    event.preventDefault();
    destination.current = id;
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" aria-label="Open menu" className="grid size-11 place-items-center border border-ivory/20 lg:hidden">
          <span aria-hidden="true" className="flex w-5 flex-col gap-[6px]">
            <span className="h-px w-full bg-ivory" />
            <span className="h-px w-3/5 self-end bg-ivory" />
          </span>
        </button>
      </SheetTrigger>

      <SheetContent
        onCloseAutoFocus={(event) => {
          // Scroll only after the sheet has closed and released the scroll lock.
          const id = destination.current;
          if (!id) return;
          event.preventDefault();
          destination.current = null;
          requestAnimationFrame(() => scrollToSection(id));
        }}
      >
        <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line px-5 sm:px-8">
          <SheetTitle>Menu</SheetTitle>
          <SheetClose asChild>
            <button type="button" aria-label="Close menu" className="grid size-11 place-items-center border border-ivory/20">
              <X className="size-4" />
            </button>
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">Jump to a section of the portfolio.</SheetDescription>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-4 sm:px-8">
          <ul>
            {navItems.map((item, index) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.12 + index * 0.05 }}
                className="border-b border-line"
              >
                <a
                  href={`#${item.id}`}
                  onClick={go(item.id)}
                  aria-current={active === item.id ? "location" : undefined}
                  className="flex min-h-16 items-center gap-5 py-2"
                >
                  <span className="eyebrow w-6 text-gold">{String(index).padStart(2, "0")}</span>
                  <span className={cn("font-serif text-[2.25rem] leading-none", active === item.id && "italic")}>
                    {item.label}
                  </span>
                </a>
              </motion.li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-line p-5 sm:p-8">
          <Button asChild variant="default" size="lg" className="w-full justify-between">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              Connect on LinkedIn
              <ArrowUpRight />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
          <p className="eyebrow mt-4 text-silver">{profile.location}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
