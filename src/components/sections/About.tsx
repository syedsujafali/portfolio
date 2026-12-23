import { TextGenerateEffect } from "@/components/library/aceternity/text-generate-effect";
import { HyperText } from "@/components/library/magicui/hyper-text";
import BlurText from "@/components/library/reactbits/BlurText";
import ScrollReveal from "@/components/library/reactbits/ScrollReveal";
import { AboutBackdrop } from "@/components/visuals/AboutBackdrop";
import { FloatingCompanies3D } from "@/components/visuals/FloatingCompanies3D";
import { profile } from "@/data/profile";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative isolate overflow-hidden bg-[#F4F2EC] text-midnight">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(17_15_26/0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(85%_70%_at_50%_45%,black,transparent)] opacity-55"
      />
      <AboutBackdrop />

      <div className="container-x relative z-10 py-28 lg:py-36">
        <div className="text-center">
          {/* 1. Magic UI HyperText for "About Me" */}
          <div className="inline-block border-b-2 border-teal-ink pb-2">
            <HyperText
              duration={750}
              className="font-serif text-3xl tracking-[-0.01em] text-midnight sm:text-4xl"
            >
              About Me
            </HyperText>
          </div>

          {/* 2. React Bits BlurText for "Built Around Data, Systems & Reliability." */}
          <h2 id="about-title" className="mt-6">
            <BlurText
              text="Built Around Data, Systems & Reliability."
              animateBy="words"
              focusOnHover
              delay={70}
              stepDuration={0.75}
              className="justify-center font-serif text-[clamp(1.65rem,3.5vw,3.5rem)] leading-[1.08] tracking-[-0.02em] text-midnight"
              wordClassName={(word) => (word === "Reliability." ? "italic text-teal-ink" : undefined)}
            />
          </h2>

          <div className="mx-auto mt-8 max-w-3xl">
            {/* 3. Aceternity UI TextGenerateEffect for paragraph 1 (GPU-composited opacity, no blur spike on scroll) */}
            <TextGenerateEffect
              words={profile.summary.lede}
              filter={false}
              duration={0.35}
              staggerDelay={0.016}
              className="text-[1.125rem] leading-[1.65] font-medium text-midnight sm:text-[1.25rem]"
            />

            {/* 4. React Bits ScrollReveal for paragraph 2 */}
            <ScrollReveal
              baseOpacity={0.3}
              stagger={0.03}
              containerClassName="mt-4"
              textClassName="text-[0.95rem] leading-[1.75] text-midnight/85"
            >
              {`${profile.summary.body[0]} ${profile.summary.body[1]}`}
            </ScrollReveal>
          </div>

          <FloatingCompanies3D />
        </div>
      </div>
    </section>
  );
}
