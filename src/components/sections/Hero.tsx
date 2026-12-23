import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { EASE } from "@/components/animations/easing";
import { Magnetic } from "@/components/animations/Magnetic";
import BlurText from "@/components/library/reactbits/BlurText";
import { Button } from "@/components/ui/button";
import { FloatingSkills3D } from "@/components/visuals/FloatingSkills3D";
import { HeroBackdrop } from "@/components/visuals/HeroBackdrop";
import { profile } from "@/data/profile";
import { scrollToSection } from "@/lib/hooks";

const phrases = [
  {
    text: "Backend Database\nAdministration.",
    accent: "italic bg-gradient-to-r from-azure via-emerald to-gold bg-clip-text text-transparent pr-[0.06em]",
  },
  {
    text: "Cloud, Python &\nAutomation.",
    accent: "italic bg-gradient-to-r from-violet via-azure to-emerald bg-clip-text text-transparent pr-[0.06em]",
  },
  {
    text: "Full-Stack &\nData Systems.",
    accent: "italic bg-gradient-to-r from-coral via-gold to-azure bg-clip-text text-transparent pr-[0.06em]",
  },
  {
    text: "Enterprise Search\n& Consulting.",
    accent: "italic bg-gradient-to-r from-emerald via-azure to-violet bg-clip-text text-transparent pr-[0.06em]",
  },
] as const;

export function Hero({ ready }: { ready: boolean }) {
  const reduced = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState<number>(phrases[0].text.length);
  const [deleting, setDeleting] = useState(false);
  const [started, setStarted] = useState(false);

  // Wait for the initial BlurText reveal before starting the backspace/retype loop
  useEffect(() => {
    if (!ready || reduced) return;
    const startTimer = window.setTimeout(() => {
      setStarted(true);
      setDeleting(true);
    }, 3200);
    return () => window.clearTimeout(startTimer);
  }, [ready, reduced]);

  useEffect(() => {
    if (!started || reduced) return;
    const target = phrases[phraseIndex].text;

    if (deleting) {
      if (charCount > 0) {
        const timer = window.setTimeout(() => setCharCount((c) => c - 1), 28);
        return () => window.clearTimeout(timer);
      }
      const nextTimer = window.setTimeout(() => {
        setPhraseIndex((i) => (i + 1) % phrases.length);
        setDeleting(false);
      }, 260);
      return () => window.clearTimeout(nextTimer);
    }

    if (charCount < target.length) {
      const timer = window.setTimeout(() => setCharCount((c) => c + 1), 46);
      return () => window.clearTimeout(timer);
    }

    const holdTimer = window.setTimeout(() => setDeleting(true), 2600);
    return () => window.clearTimeout(holdTimer);
  }, [charCount, deleting, phraseIndex, reduced, started]);

  const currentPhrase = phrases[phraseIndex];
  const visibleText = reduced ? phrases[0].text : currentPhrase.text.slice(0, charCount);
  const [lineTwo = "", lineThree = ""] = visibleText.split("\n");
  const hasNewline = visibleText.includes("\n");

  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <HeroBackdrop ready={ready} />
      <FloatingSkills3D ready={ready} />

      <div className="container-x pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center pt-24 pb-24 text-center sm:pb-20 lg:pt-28 lg:pb-16">
        <div className="mx-auto w-full max-w-7xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
            className="eyebrow mb-5 inline-flex items-center justify-center gap-2 text-[9.5px] tracking-[0.14em] text-silver/90 sm:mb-6 sm:gap-3 sm:text-[11px] sm:tracking-[0.2em]"
          >
            <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-azure" />
            <span className="sm:hidden">Hyderabad, IN · Data &amp; Cloud</span>
            <span className="hidden sm:inline">Hyderabad, IN · SQL, NoSQL, Cloud &amp; Automation</span>
          </motion.p>

          <h1
            id="hero-title"
            className="font-serif text-[13.2vw] leading-[0.95] tracking-[0.025em] sm:text-[10.4vw] lg:text-[min(8.2vw,8.75rem)] lg:leading-[0.94]"
          >
            {reduced ? (
              <span className="block">Atif Ullah Khan.</span>
            ) : (
              <BlurText
                as="span"
                text="Atif Ullah Khan."
                active={ready}
                className="justify-center"
                startDelay={180}
                delay={90}
                stepDuration={1.15}
                easing={[0.16, 1, 0.3, 1]}
                animationFrom={{ filter: "blur(14px)", opacity: 0, y: 36 }}
                animationTo={[{ filter: "blur(0px)", opacity: 1, y: 0 }]}
              />
            )}

            {/* Dynamic backspacing & retyping lines */}
            <span className="sr-only">
              Backend Database Administration, Cloud, Python &amp; Automation, Full-Stack &amp; Data Systems.
            </span>
            <span aria-hidden="true" className="block min-h-[1.86em]">
              {!started && !reduced ? (
                <>
                  <BlurText
                    as="span"
                    text="Backend Database"
                    active={ready}
                    className="justify-center"
                    startDelay={360}
                    delay={90}
                    stepDuration={1.15}
                    easing={[0.16, 1, 0.3, 1]}
                    animationFrom={{ filter: "blur(14px)", opacity: 0, y: 36 }}
                    animationTo={[{ filter: "blur(0px)", opacity: 1, y: 0 }]}
                  />
                  <BlurText
                    as="span"
                    text="Administration."
                    active={ready}
                    className="justify-center"
                    startDelay={540}
                    delay={90}
                    stepDuration={1.15}
                    easing={[0.16, 1, 0.3, 1]}
                    animationFrom={{ filter: "blur(14px)", opacity: 0, y: 36 }}
                    animationTo={[{ filter: "blur(0px)", opacity: 1, y: 0 }]}
                    wordClassName={() => phrases[0].accent}
                  />
                </>
              ) : (
                <>
                  <span className="block min-h-[0.93em]">
                    {lineTwo}
                    {!hasNewline && !reduced && <Caret />}
                  </span>
                  <span className="block min-h-[0.93em]">
                    <span className={currentPhrase.accent}>{lineThree}</span>
                    {hasNewline && !reduced && <Caret />}
                  </span>
                </>
              )}
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 0.8 }}
            className="pointer-events-auto mx-auto mt-7 flex w-full max-w-[15.5rem] flex-col items-stretch justify-center gap-2.5 sm:mt-10 sm:max-w-none sm:flex-row sm:items-center sm:gap-3.5"
          >
            <Magnetic className="flex w-full sm:w-auto">
              <Button asChild size="lg" className="h-12 w-full px-5 text-[13px] sm:h-14 sm:w-auto sm:px-6 sm:text-sm">
                <a
                  href="#expertise"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("expertise");
                  }}
                >
                  Explore Expertise
                  <ArrowDown className="transition-transform duration-500 ease-luxe group-hover/button:translate-y-0.5" />
                </a>
              </Button>
            </Magnetic>
            <Magnetic className="flex w-full sm:w-auto">
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 w-full bg-midnight/50 px-5 text-[13px] backdrop-blur-md sm:h-14 sm:w-auto sm:px-6 sm:text-sm"
              >
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                  Connect on LinkedIn
                  <ArrowUpRight className="transition-transform duration-500 ease-luxe group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            </Magnetic>
          </motion.div>
        </div>
      </div>

      {/* Minimal architectural scroll cue */}
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection("about");
        }}
        aria-label="Scroll to About"
        className="group absolute bottom-7 left-5 z-20 flex items-end gap-3 sm:left-8 lg:left-12 2xl:left-16"
      >
        <span aria-hidden="true" className="relative block h-11 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-gradient-to-b from-azure via-violet to-coral" />
        </span>
        <span className="eyebrow text-[10px] text-silver/70 transition-colors group-hover:text-ivory">Scroll</span>
      </a>
    </section>
  );
}

function Caret() {
  return (
    <span
      aria-hidden="true"
      className="ml-1.5 inline-block h-[0.8em] w-[3px] translate-y-[0.06em] animate-[caret-blink_0.9s_steps(1,end)_infinite] bg-gradient-to-b from-azure via-violet to-coral"
    />
  );
}
