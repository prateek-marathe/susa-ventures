"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BanyanVolcanoSvg } from "@/components/svg/BanyanVolcanoSvg";
import { VolcanoParticles } from "@/components/webgl/VolcanoParticles";
import {
  PartnerCurtainsProvider,
  WebGLPartnerCard,
} from "@/components/webgl/PartnerCurtains";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface PartnerProfile {
  id: string;
  index: string;
  name: string;
  role: string;
  focus: string;
  notable: string;
  href: string;
  platformLabel: string;
  emergenceStart: number;
  desktopSlotClass: string;
  mobileSlotClass: string;
  orbit: {
    x: number;
    y: number;
    rotation: number;
    duration: number;
    phaseOffset: number;
  };
}

const PARTNERS: PartnerProfile[] = [
  {
    id: "chad-byers",
    index: "01",
    name: "Chad Byers",
    role: "Co-Founder & General Partner",
    focus: "Fintech, Supply Chain & Marketplaces",
    notable: "Robinhood, Flexport, Stord",
    href: "https://x.com/chadbyers",
    platformLabel: "X / @chadbyers",
    emergenceStart: 0.22,
    desktopSlotClass:
      "md:left-[3.5%] lg:left-[6%] xl:left-[8%] md:top-[12%] lg:top-[11%]",
    mobileSlotClass: "translate-y-0",
    orbit: {
      x: 13,
      y: -17,
      rotation: 1.45,
      duration: 5.8,
      phaseOffset: 0.0,
    },
  },
  {
    id: "pratyush-buddiga",
    index: "02",
    name: "Pratyush Buddiga",
    role: "Partner",
    focus: "AI Infrastructure, Dev Tools & Frontier Tech",
    notable: "Together AI, Viz.ai",
    href: "https://x.com/pratyushbuddiga",
    platformLabel: "X / @pratyushbuddiga",
    emergenceStart: 0.38,
    desktopSlotClass:
      "md:right-[4%] lg:right-[6.5%] xl:right-[8.5%] md:top-[16%] lg:top-[15%]",
    mobileSlotClass: "translate-y-5",
    orbit: {
      x: -14,
      y: -16,
      rotation: -1.55,
      duration: 6.4,
      phaseOffset: 0.9,
    },
  },
  {
    id: "misha-gordon-rowe",
    index: "03",
    name: "Misha Gordon-Rowe",
    role: "Partner",
    focus: "Healthcare, Digital Health & Enterprise SaaS",
    notable: "Casetext, Newfront, Outschool",
    href: "https://www.linkedin.com/in/misha-gordonrowe/",
    platformLabel: "LinkedIn",
    emergenceStart: 0.54,
    desktopSlotClass:
      "md:left-[7.5%] lg:left-[11.5%] xl:left-[14%] md:bottom-[6.5%] lg:bottom-[6%]",
    mobileSlotClass: "translate-y-0",
    orbit: {
      x: 14,
      y: 18,
      rotation: -1.4,
      duration: 6.9,
      phaseOffset: 1.7,
    },
  },
  {
    id: "shaheer-sandhu",
    index: "04",
    name: "Shaheer Sandhu",
    role: "Partner",
    focus: "Applied AI, Industrial Automation, Next-Gen Platforms",
    notable: "Early-Stage Technical Founders",
    href: "https://x.com/shaheersan",
    platformLabel: "X / @shaheersan",
    emergenceStart: 0.7,
    desktopSlotClass:
      "md:right-[6.5%] lg:right-[10.5%] xl:right-[13%] md:bottom-[4%] lg:bottom-[3.5%]",
    mobileSlotClass: "translate-y-5",
    orbit: {
      x: -12,
      y: 16,
      rotation: 1.6,
      duration: 5.5,
      phaseOffset: 2.4,
    },
  },
];

export function Act4_EruptionCards() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const volcanoWrapperRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  // External mutable refs driven at 60fps by GSAP without React re-renders
  const intensityRef = useRef<number>(0.15);
  const scrollVelocityRef = useRef<number>(0);

  // Toggles requestAnimationFrame inside <VolcanoParticles /> only while Act IV is active
  const [isParticlesActive, setIsParticlesActive] = useState<boolean>(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const volcanoWrapper = volcanoWrapperRef.current;
      const header = headerRef.current;

      if (!section || !volcanoWrapper || !header) return;

      const lavaVeins = volcanoWrapper.querySelector<SVGGElement>(
        "#volcano-lava-veins"
      );
      const banyanRoot = volcanoWrapper.querySelector<SVGGElement>(
        "#banyan-root-group"
      );

      // 1. Initial State: Seamless continuation from Act III's ignited volcano
      intensityRef.current = 0.15;
      scrollVelocityRef.current = 0;

      if (lavaVeins) {
        gsap.set(lavaVeins, {
          opacity: 0.75,
          filter: "drop-shadow(0 0 10px rgba(217, 107, 39, 0.55))",
        });
      }

      if (banyanRoot) {
        gsap.set(banyanRoot, { opacity: 0.32 });
      }

      gsap.set(header, { y: 20, autoAlpha: 0 });

      const revealWrappers = gsap.utils.toArray<HTMLDivElement>(
        ".act4-card-reveal",
        section
      );
      const orbitWrappers = gsap.utils.toArray<HTMLDivElement>(
        ".act4-card-orbit",
        section
      );

      gsap.set(revealWrappers, {
        y: 80,
        scale: 0.92,
        autoAlpha: 0,
        force3D: true,
      });

      // 2. Continuous GPU-Accelerated Air-Current Revolution Loop on Outer Orbit Wrappers
      const mm = gsap.matchMedia();
      const orbitTweens: gsap.core.Tween[] = [];

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        orbitWrappers.forEach((orbitEl, idx) => {
          const spec = PARTNERS[idx]?.orbit;
          if (!spec) return;

          gsap.set(orbitEl, {
            x: -spec.x * 0.5,
            y: -spec.y * 0.5,
            rotation: -spec.rotation * 0.5,
            force3D: true,
          });

          const tween = gsap.to(orbitEl, {
            x: spec.x * 0.5,
            y: spec.y * 0.5,
            rotation: spec.rotation * 0.5,
            duration: spec.duration,
            delay: spec.phaseOffset,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            force3D: true,
            paused: true,
          });

          orbitTweens.push(tween);
        });
      });

      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        orbitWrappers.forEach((orbitEl, idx) => {
          const spec = PARTNERS[idx]?.orbit;
          if (!spec) return;

          gsap.set(orbitEl, {
            x: -spec.x * 0.25,
            y: -spec.y * 0.3,
            rotation: -spec.rotation * 0.35,
            force3D: true,
          });

          const tween = gsap.to(orbitEl, {
            x: spec.x * 0.25,
            y: spec.y * 0.3,
            rotation: spec.rotation * 0.35,
            duration: spec.duration,
            delay: spec.phaseOffset,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            force3D: true,
            paused: true,
          });

          orbitTweens.push(tween);
        });
      });

      // Smooth velocity decay on GSAP ticker so WebGL curtains settle naturally
      const decayVelocity = () => {
        scrollVelocityRef.current *= 0.9;
        if (Math.abs(scrollVelocityRef.current) < 0.002) {
          scrollVelocityRef.current = 0;
        }
      };
      gsap.ticker.add(decayVelocity);

      // 3. Master Pinned Scroll & Orbital Choreography (0.00 -> 1.00 across +=340%)
      const intensityState = { value: 0.15 };

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=340%",
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => {
            setIsParticlesActive(true);
            orbitTweens.forEach((t) => t.resume());
          },
          onEnterBack: () => {
            setIsParticlesActive(true);
            orbitTweens.forEach((t) => t.resume());
          },
          onLeave: () => {
            const rect = section.getBoundingClientRect();
            const stillVisible = rect.bottom > 10 && rect.top < window.innerHeight - 10;
            if (!stillVisible) {
              setIsParticlesActive(false);
              scrollVelocityRef.current = 0;
              orbitTweens.forEach((t) => t.pause());
            }
          },
          onLeaveBack: () => {
            setIsParticlesActive(false);
            scrollVelocityRef.current = 0;
            orbitTweens.forEach((t) => t.pause());
          },
          onUpdate: (self) => {
            const rawVel = self.getVelocity();
            scrollVelocityRef.current = gsap.utils.clamp(
              -3.5,
              3.5,
              rawVel / 850
            );
          },
        },
      });

      // ---------------------------------------------------------------------
      // PHASE 1 (0%–22%): Eruption Surge & Top-Center Section Header
      // ---------------------------------------------------------------------
      masterTl.to(
        intensityState,
        {
          value: 1.0,
          duration: 0.22,
          ease: "power2.out",
          onUpdate: () => {
            intensityRef.current = intensityState.value;
          },
        },
        0
      );

      if (lavaVeins) {
        masterTl.to(
          lavaVeins,
          {
            keyframes: [
              {
                opacity: 1,
                filter: "drop-shadow(0 0 18px rgba(197, 160, 89, 0.85))",
                duration: 0.08,
                ease: "power2.out",
              },
              {
                opacity: 0.82,
                filter: "drop-shadow(0 0 12px rgba(217, 107, 39, 0.7))",
                duration: 0.07,
                ease: "sine.inOut",
              },
              {
                opacity: 1,
                filter: "drop-shadow(0 0 20px rgba(197, 160, 89, 0.9))",
                duration: 0.07,
                ease: "sine.inOut",
              },
            ],
          },
          0
        );
      }

      masterTl.to(
        header,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.16,
          ease: "power3.out",
        },
        0.05
      );

      // ---------------------------------------------------------------------
      // PHASE 2 (22%–88%): Sequential Partner Card Emergence (22%, 38%, 54%, 70%)
      // ---------------------------------------------------------------------
      PARTNERS.forEach((partner, idx) => {
        const revealEl = revealWrappers[idx];
        if (!revealEl) return;

        masterTl.to(
          revealEl,
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.18,
            ease: "power3.out",
            force3D: true,
          },
          partner.emergenceStart
        );
      });

      // Subtle warm magma pulse continuing while cards orbit (22% -> 100%)
      if (lavaVeins) {
        masterTl.to(
          lavaVeins,
          {
            keyframes: [
              { opacity: 0.84, duration: 0.18, ease: "sine.inOut" },
              { opacity: 1.0, duration: 0.18, ease: "sine.inOut" },
              { opacity: 0.86, duration: 0.18, ease: "sine.inOut" },
              { opacity: 0.98, duration: 0.24, ease: "sine.inOut" },
            ],
          },
          0.22
        );
      }

      // Hold the complete 4-card orbital constellation cleanly through 100%
      masterTl.to({}, { duration: 0.12 }, 0.88);

      return () => {
        gsap.ticker.remove(decayVelocity);
        orbitTweens.forEach((t) => t.kill());
      };
    },
    { scope: sectionRef }
  );

  return (
    <PartnerCurtainsProvider>
      <section
        ref={sectionRef}
        id="act-4-eruption-cards"
        aria-label="Susa Ventures — The Partnership"
        className="relative h-screen w-full overflow-hidden bg-[#F0F1EC] text-[#18221F] select-none"
      >
        {/* ===================================================================
            LAYER 1: STRATIFIED VOLCANO ANCHORED AT BOTTOM-CENTER
        =================================================================== */}
        <div
          ref={volcanoWrapperRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <BanyanVolcanoSvg className="h-full w-full" />
        </div>

        {/* ===================================================================
            LAYER 2: RISING MAGMA EMBERS & THERMAL AIR CURRENTS CANVAS
        =================================================================== */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-15"
        >
          <VolcanoParticles
            intensityRef={intensityRef}
            isActive={isParticlesActive}
          />
        </div>

        {/* ===================================================================
            LAYER 3: TOP-CENTER EDITORIAL SECTION HEADER
        =================================================================== */}
        <header
          ref={headerRef}
          className="pointer-events-none absolute inset-x-0 top-6 md:top-8 z-30 flex flex-col items-center px-6 text-center opacity-0"
        >
          <div className="inline-flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px w-5 bg-[#C5A059]"
            />
            <span className="font-mono text-[10px] md:text-[11px] tracking-[0.26em] uppercase text-[#5C6B64]">
              THE PARTNERSHIP
            </span>
            <span
              aria-hidden="true"
              className="h-px w-5 bg-[#C5A059]"
            />
          </div>

          <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl md:text-[38px] font-normal tracking-[0.04em] text-[#18221F]">
            Architects of Day Zero
          </h2>
        </header>

        {/* ===================================================================
            LAYER 4: ASYMMETRIC ORBITAL PARTNER CARD CONSTELLATION
            - Desktop (md+): 2 flanking left, 2 flanking right around crater plume
            - Mobile (<md): Clean stacked staggered 2-column orbital grid
        =================================================================== */}
        <div className="relative z-20 mx-auto flex h-full w-full max-w-[1440px] items-center justify-center px-4 pt-24 pb-8 md:block md:p-0">
          <div className="grid w-full max-w-[420px] grid-cols-2 gap-x-3.5 gap-y-4 md:block md:max-w-none md:h-full md:w-full">
            {PARTNERS.map((partner) => (
              <div
                key={partner.id}
                className={`act4-card-orbit will-change-transform md:absolute md:w-[218px] lg:w-[250px] xl:w-[272px] ${partner.mobileSlotClass} ${partner.desktopSlotClass}`}
              >
                <div className="act4-card-reveal opacity-0 will-change-transform">
                  <WebGLPartnerCard
                    index={partner.index}
                    name={partner.name}
                    role={partner.role}
                    focus={partner.focus}
                    notable={partner.notable}
                    href={partner.href}
                    platformLabel={partner.platformLabel}
                    scrollVelocityRef={scrollVelocityRef}
                    className="shadow-[0_18px_42px_-16px_rgba(24,34,31,0.18)]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PartnerCurtainsProvider>
  );
}