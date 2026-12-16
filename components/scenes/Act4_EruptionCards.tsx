"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VolcanoParticles } from "@/components/webgl/VolcanoParticles";
import {
  PartnerCurtainsProvider,
  WebGLPartnerCard,
} from "@/components/webgl/PartnerCurtains";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface SusaPartner {
  id: string;
  name: string;
  role: string;
  href: string;
  image: string;
  revealStart: number;
}

const SUSA_PARTNERS: SusaPartner[] = [
  {
    id: "chad-byers",
    name: "Chad Byers",
    role: "General Partner",
    href: "https://x.com/chadbyers",
    image: "/partners/chad-byers.jpg",
    revealStart: 0.14,
  },
  {
    id: "pratyush-buddiga",
    name: "Pratyush Buddiga",
    role: "General Partner",
    href: "https://x.com/pratyushbuddiga",
    image: "/partners/pratyush-buddiga.jpg",
    revealStart: 0.32,
  },
  {
    id: "misha-gordon-rowe",
    name: "Misha Gordon-Rowe",
    role: "Partner",
    href: "https://www.linkedin.com/in/misha-gordonrowe/",
    image: "/partners/misha-gordon-rowe.jpg",
    revealStart: 0.5,
  },
  {
    id: "shaheer-sandhu",
    name: "Shaheer Sandhu",
    role: "Partner",
    href: "https://x.com/shaheersan",
    image: "/partners/shaheer-sandhu.jpg",
    revealStart: 0.68,
  },
];

export function Act4_EruptionCards() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const cardSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const airFlowWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollVelocityRef = useRef<number>(0);
  const particleIntensityRef = useRef<number>(0);
  const [particlesActive, setParticlesActive] = useState(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const header = headerRef.current;
      if (!section) return;

      const slots = cardSlotRefs.current;
      const airFlowWrappers = airFlowWrapperRefs.current;

      if (header) {
        gsap.set(header, { opacity: 0, y: 28 });
      }

      slots.forEach((slot) => {
        if (!slot) return;
        gsap.set(slot, {
          opacity: 0,
          y: () => Math.max(window.innerHeight * 0.92, 680),
          force3D: true,
        });
      });

      const mm = gsap.matchMedia();
      const airFlowTweens: gsap.core.Tween[] = [];

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        airFlowWrappers.forEach((wrapper, idx) => {
          if (!wrapper) return;
          gsap.set(wrapper, { y: 8, force3D: true });
          const flowTween = gsap.to(wrapper, {
            y: -8,
            duration: 4.2 + idx * 0.35,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: idx * 0.45,
            paused: true,
          });
          airFlowTweens.push(flowTween);
        });
      });

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const vel = self.getVelocity();
            scrollVelocityRef.current = vel;
            // Maintain 0.55 ambient upward air flow when idle, surging to 1.0 on scroll
            particleIntensityRef.current = Math.min(
              1,
              0.55 + Math.abs(vel) / 2000
            );
          },
          onEnter: () => {
            setParticlesActive(true);
            particleIntensityRef.current = 0.65;
            airFlowTweens.forEach((t) => t.resume());
          },
          onEnterBack: () => {
            setParticlesActive(true);
            particleIntensityRef.current = 0.65;
            airFlowTweens.forEach((t) => t.resume());
          },
          onLeave: () => {
            scrollVelocityRef.current = 0;
            particleIntensityRef.current = 0;
            setParticlesActive(false);
            airFlowTweens.forEach((t) => t.pause());
          },
          onLeaveBack: () => {
            scrollVelocityRef.current = 0;
            particleIntensityRef.current = 0;
            setParticlesActive(false);
            airFlowTweens.forEach((t) => t.pause());
          },
        },
      });

      masterTl.to({}, { duration: 1, ease: "none" }, 0);

      if (header) {
        masterTl.to(
          header,
          {
            opacity: 1,
            y: 0,
            duration: 0.12,
            ease: "power3.out",
          },
          0.02
        );
      }

      SUSA_PARTNERS.forEach((partner, idx) => {
        const slot = slots[idx];
        if (!slot) return;

        masterTl.to(
          slot,
          {
            opacity: 1,
            y: 0,
            duration: 0.2,
            ease: "power3.out",
          },
          partner.revealStart
        );
      });

      return () => {
        airFlowTweens.forEach((t) => t.kill());
      };
    },
    { scope: sectionRef }
  );

  return (
    <PartnerCurtainsProvider>
      <section
        ref={sectionRef}
        id="act-4-eruption-cards"
        aria-label="Susa Ventures — Partnership"
        className="relative flex h-screen w-full flex-col justify-center overflow-hidden bg-[#18221F] text-[#EAEFE9] select-none"
      >
        {/* Rising Air Dots & Micro-Lines Canvas Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <VolcanoParticles
            intensityRef={particleIntensityRef}
            isActive={particlesActive}
          />
        </div>

        {/* Clean, Well-Spaced 4-Card Composition Suspended in Flowing Air */}
        <div
          id="partners"
          className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-center px-6 sm:px-8 lg:px-10"
        >
          <header ref={headerRef} className="mb-8 text-center sm:mb-11">
            <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-[#C5A059]">
              PARTNERSHIP
            </p>
            <h2 className="mt-2.5 font-serif text-3xl sm:text-4xl md:text-[42px] leading-tight font-normal tracking-[0.01em] text-[#EAEFE9]">
              The Partners
            </h2>
          </header>

          <div className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-4 sm:gap-6 md:gap-7 lg:max-w-6xl lg:grid-cols-4 lg:gap-8">
            {SUSA_PARTNERS.map((partner, idx) => (
              <div
                key={partner.id}
                ref={(el) => {
                  cardSlotRefs.current[idx] = el;
                }}
                className="w-full opacity-0 will-change-[transform,opacity]"
              >
                <div
                  ref={(el) => {
                    airFlowWrapperRefs.current[idx] = el;
                  }}
                  className="w-full will-change-transform"
                >
                  <WebGLPartnerCard
                    name={partner.name}
                    role={partner.role}
                    href={partner.href}
                    image={partner.image}
                    scrollVelocityRef={scrollVelocityRef}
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