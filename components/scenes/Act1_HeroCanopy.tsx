"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CanopyWipeSvg } from "@/components/svg/CanopyWipeSvg";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

interface PollenMote {
  id: number;
  left: string;
  top: string;
  size: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
  maxOpacity: number;
  isAmber: boolean;
}

const POLLEN_MOTES: PollenMote[] = [
  { id: 1, left: "8%", top: "18%", size: 3, driftX: 46, driftY: -38, duration: 7.4, delay: 0.2, maxOpacity: 0.42, isAmber: true },
  { id: 2, left: "16%", top: "64%", size: 2.5, driftX: 38, driftY: -52, duration: 8.6, delay: 1.1, maxOpacity: 0.34, isAmber: false },
  { id: 3, left: "23%", top: "32%", size: 4, driftX: 54, driftY: -42, duration: 9.2, delay: 0.5, maxOpacity: 0.38, isAmber: true },
  { id: 4, left: "29%", top: "78%", size: 2, driftX: 32, driftY: -46, duration: 6.8, delay: 1.8, maxOpacity: 0.3, isAmber: false },
  { id: 5, left: "35%", top: "14%", size: 3.5, driftX: 48, driftY: -34, duration: 8.1, delay: 0.9, maxOpacity: 0.4, isAmber: true },
  { id: 6, left: "41%", top: "55%", size: 2.5, driftX: 42, driftY: -48, duration: 7.9, delay: 2.3, maxOpacity: 0.32, isAmber: false },
  { id: 7, left: "47%", top: "84%", size: 3, driftX: 36, driftY: -56, duration: 9.5, delay: 0.4, maxOpacity: 0.36, isAmber: true },
  { id: 8, left: "53%", top: "22%", size: 2, driftX: 44, driftY: -36, duration: 7.2, delay: 1.5, maxOpacity: 0.28, isAmber: false },
  { id: 9, left: "58%", top: "68%", size: 3.5, driftX: 50, driftY: -44, duration: 8.8, delay: 0.7, maxOpacity: 0.4, isAmber: true },
  { id: 10, left: "64%", top: "38%", size: 2.5, driftX: 40, driftY: -50, duration: 7.6, delay: 2.1, maxOpacity: 0.34, isAmber: false },
  { id: 11, left: "69%", top: "16%", size: 3, driftX: 52, driftY: -40, duration: 9.0, delay: 1.3, maxOpacity: 0.38, isAmber: true },
  { id: 12, left: "74%", top: "74%", size: 2, driftX: 34, driftY: -48, duration: 6.9, delay: 0.6, maxOpacity: 0.3, isAmber: false },
  { id: 13, left: "79%", top: "46%", size: 4, driftX: 48, driftY: -38, duration: 8.4, delay: 1.9, maxOpacity: 0.42, isAmber: true },
  { id: 14, left: "84%", top: "26%", size: 2.5, driftX: 38, driftY: -44, duration: 7.8, delay: 0.3, maxOpacity: 0.32, isAmber: false },
  { id: 15, left: "89%", top: "62%", size: 3, driftX: 44, driftY: -52, duration: 8.9, delay: 1.6, maxOpacity: 0.36, isAmber: true },
  { id: 16, left: "93%", top: "82%", size: 2.5, driftX: 30, driftY: -42, duration: 7.3, delay: 2.5, maxOpacity: 0.3, isAmber: false },
  { id: 17, left: "12%", top: "44%", size: 3.5, driftX: 50, driftY: -36, duration: 9.4, delay: 1.0, maxOpacity: 0.38, isAmber: true },
  { id: 18, left: "61%", top: "88%", size: 2.5, driftX: 42, driftY: -54, duration: 8.2, delay: 1.4, maxOpacity: 0.34, isAmber: false },
];

const LEFT_CANOPY_IDS = [
  "#canopy-left-1",
  "#canopy-left-2",
  "#canopy-left-3",
  "#canopy-left-4",
] as const;

const RIGHT_CANOPY_IDS = [
  "#canopy-right-1",
  "#canopy-right-2",
  "#canopy-right-3",
  "#canopy-right-4",
] as const;

export function Act1_HeroCanopy() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const titleContainerRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const canopyWrapperRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const titleEl = titleRef.current;
      const titleContainer = titleContainerRef.current;
      const scrollCue = scrollCueRef.current;
      const canopyWrapper = canopyWrapperRef.current;
      const veil = veilRef.current;

      if (!section || !titleEl || !titleContainer || !scrollCue || !canopyWrapper || !veil) {
        return;
      }

      // 1. Set initial resting edge-framing positions so outer canopy leaves are
      // visible and swaying in the breeze while leaving the center clear.
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const initialLeftOffsets = isMobile
        ? [-32, -29, -26, -24]
        : [-78, -74, -70, -66];
      const initialRightOffsets = isMobile
        ? [32, 29, 26, 24]
        : [78, 74, 70, 66];

      LEFT_CANOPY_IDS.forEach((id, idx) => {
        const el = canopyWrapper.querySelector(id);
        if (el) gsap.set(el, { xPercent: initialLeftOffsets[idx], force3D: true });
      });
      RIGHT_CANOPY_IDS.forEach((id, idx) => {
        const el = canopyWrapper.querySelector(id);
        if (el) gsap.set(el, { xPercent: initialRightOffsets[idx], force3D: true });
      });

      // 2. Initial Load Entrance: SplitText word-masked character reveal
      const split = SplitText.create(titleEl, {
        type: "chars,words",
        mask: "words",
      });

      const introTl = gsap.timeline({ defaults: { ease: "power4.out" } });

      introTl
        .from(split.chars, {
          yPercent: 110,
          duration: 0.95,
          stagger: 0.028,
          clearProps: "transform",
        })
        .fromTo(
          scrollCue,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.75 },
          "-=0.45"
        );

      // Subtle continuous breathing pulse on the bottom scroll hairline
      gsap.to(".act1-cue-line", {
        scaleY: 0.45,
        transformOrigin: "top center",
        duration: 1.8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      // 3. Ambient Air-Flow & Breeze Physics (Continuous Loop)
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Anchor left foliage paths toward the left trunk edge and right toward right edge
        const leftPaths = gsap.utils.toArray<SVGPathElement>(
          LEFT_CANOPY_IDS.map((id) => `${id} path`).join(", "),
          canopyWrapper
        );
        const rightPaths = gsap.utils.toArray<SVGPathElement>(
          RIGHT_CANOPY_IDS.map((id) => `${id} path`).join(", "),
          canopyWrapper
        );

        leftPaths.forEach((pathEl) => {
          gsap.set(pathEl, { transformOrigin: "0% 50%" });
          gsap.to(pathEl, {
            rotation: () => gsap.utils.random(-2.8, 2.8),
            skewX: () => gsap.utils.random(-1.5, 1.5),
            duration: () => gsap.utils.random(3.6, 5.8),
            delay: () => gsap.utils.random(0, 2.2),
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        });

        rightPaths.forEach((pathEl) => {
          gsap.set(pathEl, { transformOrigin: "100% 50%" });
          gsap.to(pathEl, {
            rotation: () => gsap.utils.random(-2.8, 2.8),
            skewX: () => gsap.utils.random(-1.5, 1.5),
            duration: () => gsap.utils.random(3.6, 5.8),
            delay: () => gsap.utils.random(0, 2.2),
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        });

        // 18 floating atmospheric pollen / air motes drifting diagonally
        const moteEls = gsap.utils.toArray<HTMLSpanElement>(".act1-pollen-mote", section);
        moteEls.forEach((moteEl, idx) => {
          const spec = POLLEN_MOTES[idx];
          if (!spec) return;

          gsap.fromTo(
            moteEl,
            {
              x: 0,
              y: 0,
              opacity: spec.maxOpacity * 0.25,
            },
            {
              x: spec.driftX,
              y: spec.driftY,
              opacity: spec.maxOpacity,
              duration: spec.duration,
              delay: spec.delay,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
            }
          );
        });
      });

      // Desktop pointer parallax tracking opposite to cursor (±16px)
      mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const xTo = gsap.quickTo(canopyWrapper, "x", {
          duration: 0.95,
          ease: "power3.out",
        });
        const yTo = gsap.quickTo(canopyWrapper, "y", {
          duration: 0.95,
          ease: "power3.out",
        });

        const handlePointerMove = (event: PointerEvent) => {
          const normX = (event.clientX / window.innerWidth - 0.5) * 2;
          const normY = (event.clientY / window.innerHeight - 0.5) * 2;
          xTo(-normX * 16);
          yTo(-normY * 16);
        };

        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        return () => {
          window.removeEventListener("pointermove", handlePointerMove);
        };
      });

      // 4. Pinned Scroll Convergence (pin: true, scrub: 1.2, end: "+=220%")
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=220%",
          pin: true,
          scrub: 1.2,
          anticipatePin: 1,
        },
      });

      // Fade out bottom scroll cue early in the scroll
      scrollTl.to(
        scrollCue,
        {
          autoAlpha: 0,
          y: 10,
          duration: 0.22,
          ease: "power2.out",
        },
        0
      );

      // Scale down and fade out dead-center hero title as canopy closes in
      scrollTl.to(
        titleContainer,
        {
          scale: 0.92,
          autoAlpha: 0,
          duration: 0.48,
          ease: "power2.inOut",
        },
        0.04
      );

      // Interpolate background smoothly from Archival Light (#F0F1EC) to Nocturnal Forest (#060D09)
      scrollTl.to(
        section,
        {
          backgroundColor: "#060D09",
          duration: 0.88,
          ease: "power1.inOut",
        },
        0.08
      );

      // Multi-plane parallax canopy convergence past center (xPercent: ±6) so
      // opposing foliage layers interlock with zero center gaps.
      const leftCanopyGroups = gsap.utils.toArray<SVGGElement>(
        LEFT_CANOPY_IDS.join(", "),
        canopyWrapper
      );
      const rightCanopyGroups = gsap.utils.toArray<SVGGElement>(
        RIGHT_CANOPY_IDS.join(", "),
        canopyWrapper
      );

      leftCanopyGroups.forEach((groupEl) => {
        const depth = parseFloat(groupEl.dataset.depth || "0.5");
        const duration = gsap.utils.clamp(0.62, 0.88, 0.92 - depth * 0.3);

        scrollTl.to(
          groupEl,
          {
            xPercent: 6,
            duration,
            ease: "power2.inOut",
          },
          0
        );
      });

      rightCanopyGroups.forEach((groupEl) => {
        const depth = parseFloat(groupEl.dataset.depth || "0.5");
        const duration = gsap.utils.clamp(0.62, 0.88, 0.92 - depth * 0.3);

        scrollTl.to(
          groupEl,
          {
            xPercent: -6,
            duration,
            ease: "power2.inOut",
          },
          0
        );
      });

      // Deepen converged canopy into #060D09 nocturnal forest tone at end of Act I
      // so the handoff into Act II has zero horizontal color seam.
      scrollTl.to(
        veil,
        {
          opacity: 0.78,
          duration: 0.22,
          ease: "power1.inOut",
        },
        0.78
      );

      return () => {
        split.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="act-1-hero-canopy"
      aria-label="Susa Ventures — Entrance Canopy"
      className="relative h-screen w-full overflow-hidden bg-[#F0F1EC] text-[#18221F] select-none"
    >
      {/* Floating Atmospheric Air / Pollen Motes */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        {POLLEN_MOTES.map((mote) => (
          <span
            key={mote.id}
            className={`act1-pollen-mote absolute rounded-full blur-[0.5px] will-change-transform ${
              mote.isAmber ? "bg-[#C5A059]" : "bg-[#8CA394]"
            }`}
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              opacity: 0,
            }}
          />
        ))}
      </div>

      {/* Dead-Center Editorial Hero Wordmark */}
      <div
        ref={titleContainerRef}
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center will-change-transform"
      >
        <h1
          ref={titleRef}
          className="font-serif text-4xl md:text-6xl tracking-[0.26em] uppercase font-normal text-[#18221F]"
        >
          Susa Ventures
        </h1>
      </div>

      {/* Hairline 1px Scroll Cue at Bottom */}
      <div
        ref={scrollCueRef}
        className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-3 opacity-0"
      >
        <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#18221F]/65">
          Scroll to enter the canopy
        </span>
        <span
          aria-hidden="true"
          className="act1-cue-line block h-8 w-px bg-[#18221F]/35"
        />
      </div>

      {/* Full-Viewport Multi-Plane Canopy Wipe Overlay (Overscaled 1.03x for ±16px Pointer Parallax) */}
      <div
        ref={canopyWrapperRef}
        className="pointer-events-none absolute -inset-5 z-30 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)] will-change-transform"
        aria-hidden="true"
      >
        <CanopyWipeSvg className="h-full w-full" />
      </div>

      {/* Nocturnal Forest Veil for Seamless Act I -> Act II Handoff */}
      <div
        ref={veilRef}
        className="pointer-events-none absolute inset-0 z-35 bg-[#060D09] opacity-0 will-change-[opacity]"
        aria-hidden="true"
      />
    </section>
  );
}