import { MotionConfig } from "motion/react";
import { startTransition, useCallback, useEffect, useState } from "react";
import { PageTransition } from "@/components/animations/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Education } from "@/components/sections/Education";
import { Experience } from "@/components/sections/Experience";
import { Expertise } from "@/components/sections/Expertise";
import { Hero } from "@/components/sections/Hero";
import { TechnologyStack } from "@/components/sections/TechnologyStack";
import { SectionCurve } from "@/components/ui/SectionCurve";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function App() {
  const [ready, setReady] = useState(false);
  const [rest, setRest] = useState(false);
  const reveal = useCallback(() => setReady(true), []);

  useEffect(() => startTransition(() => setRest(true)), []);

  // honour a deep link (e.g. /#experience) once those sections exist
  useEffect(() => {
    if (rest && window.location.hash.length > 1) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    }
  }, [rest]);

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <a
          href="#about"
          className="sr-only z-[110] bg-ivory px-4 py-3 text-sm text-midnight focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <PageTransition onReveal={reveal} />
        <Navbar ready={ready} />
        <main id="main">
          <Hero ready={ready} />
          {rest && (
            <>
              <SectionCurve from="#110f1a" to="#131d1f" variant="arc" />
              <TechnologyStack />
              <SectionCurve from="#131d1f" to="#F4F2EC" variant="wave" />
              <About />
              <SectionCurve from="#F4F2EC" to="#0c1218" variant="arch" />
              <Expertise />
              <SectionCurve from="#0c1218" to="#121424" variant="sweep" />
              <Experience />
              <SectionCurve from="#0c0e1a" to="#fbf8f2" variant="wave" />
              <Education />
              <SectionCurve from="#fbf8f2" to="#110f1a" variant="sweep" />
              <Contact />
            </>
          )}
        </main>
      </TooltipProvider>
    </MotionConfig>
  );
}
