"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CanopyWipeSvg } from "@/components/svg/CanopyWipeSvg";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

interface CoreMetric {
  index: string;
  figure: string;
  label: string;
}

const CORE_METRICS: CoreMetric[] = [
  {
    index: "01",
    figure: "2013",
    label: "Year Founded",
  },
  {
    index: "02",
    figure: "160+",
    label: "Early-Stage Companies Backed",
  },
  {
    index: "03",
    figure: "~$1M–$5M",
    label: "Typical Initial Check Size",
  },
  {
    index: "04",
    figure: "Zero",
    label: "Board Seats Required",
  },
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

interface BreezeLayerSpec {
  selector: string;
  origin: string;
  rotation: number;
  y: number;
  duration: number;
  offset: number;
}

const BREEZE_LAYER_SPECS: BreezeLayerSpec[] = [
  { selector: "#canopy-left-1", origin: "0% 50%", rotation: 1.1, y: -5, duration: 5.4, offset: 0.0 },
  { selector: "#canopy-left-2", origin: "0% 50%", rotation: -1.25, y: 5.5, duration: 4.9, offset: 0.35 },
  { selector: "#canopy-left-3", origin: "0% 50%", rotation: 1.35, y: -6, duration: 4.5, offset: 0.7 },
  { selector: "#canopy-left-4", origin: "0% 50%", rotation: -1.4, y: 6, duration: 4.2, offset: 1.05 },
  { selector: "#canopy-right-1", origin: "100% 50%", rotation: -1.1, y: 5, duration: 5.6, offset: 0.2 },
  { selector: "#canopy-right-2", origin: "100% 50%", rotation: 1.25, y: -5.5, duration: 5.1, offset: 0.55 },
  { selector: "#canopy-right-3", origin: "100% 50%", rotation: -1.35, y: 6, duration: 4.6, offset: 0.9 },
  { selector: "#canopy-right-4", origin: "100% 50%", rotation: 1.4, y: -6, duration: 4.3, offset: 1.25 },
];

export function Act1_2_CanopyStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canopyLayerRef = useRef<HTMLDivElement | null>(null);
  const canopyAtmosphereRef = useRef<HTMLDivElement | null>(null);
  const heroContainerRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const statsStageRef = useRef<HTMLDivElement | null>(null);
  const thesisStageRef = useRef<HTMLDivElement | null>(null);
  const thesisEyebrowRef = useRef<HTMLDivElement | null>(null);
  const thesisManifestoRef = useRef<HTMLParagraphElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const canopyLayer = canopyLayerRef.current;
      const canopyAtmosphere = canopyAtmosphereRef.current;
      const heroContainer = heroContainerRef.current;
      const heroTitle = heroTitleRef.current;
      const scrollCue = scrollCueRef.current;
      const statsStage = statsStageRef.current;
      const thesisStage = thesisStageRef.current;
      const thesisEyebrow = thesisEyebrowRef.current;
      const thesisManifesto = thesisManifestoRef.current;

      if (
        !section ||
        !canopyLayer ||
        !canopyAtmosphere ||
        !heroContainer ||
        !heroTitle ||
        !scrollCue ||
        !statsStage ||
        !thesisStage ||
        !thesisEyebrow ||
        !thesisManifesto
      ) {
        return;
      }

      // 1. Initial Hero State: Outer canopy layers frame the viewport edges while
      // leaving the center clear for the archival hero wordmark.
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const initialLeftOffsets = isMobile
        ? [-32, -29, -26, -24]
        : [-78, -74, -70, -66];
      const initialRightOffsets = isMobile
        ? [32, 29, 26, 24]
        : [78, 74, 70, 66];

      LEFT_CANOPY_IDS.forEach((id, idx) => {
        const el = canopyLayer.querySelector(id);
        if (el) gsap.set(el, { xPercent: initialLeftOffsets[idx], force3D: true });
      });
      RIGHT_CANOPY_IDS.forEach((id, idx) => {
        const el = canopyLayer.querySelector(id);
        if (el) gsap.set(el, { xPercent: initialRightOffsets[idx], force3D: true });
      });
      gsap.set(canopyAtmosphere, { autoAlpha: 0 });

      // 2. Mount Entrance Animation for Dead-Center Hero Wordmark
      const heroSplit = SplitText.create(heroTitle, {
        type: "chars,words",
        mask: "words",
      });

      const introTl = gsap.timeline({ defaults: { ease: "power4.out" } });
      introTl
        .from(heroSplit.chars, {
          yPercent: 110,
          duration: 1.15,
          stagger: 0.032,
          clearProps: "transform",
        })
        .fromTo(
          scrollCue,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.85 },
          "-=0.55"
        );

      // 3. GPU-Optimized Ambient Breeze Loop (Targeting ONLY the 8 <g> depth layers)
      const mm = gsap.matchMedia();
      let breezeTl: gsap.core.Timeline | null = null;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        breezeTl = gsap.timeline({ repeat: -1, yoyo: true });

        BREEZE_LAYER_SPECS.forEach((spec) => {
          const groupEl = canopyLayer.querySelector<SVGGElement>(spec.selector);
          if (!groupEl) return;

          gsap.set(groupEl, {
            transformOrigin: spec.origin,
            force3D: true,
          });

          breezeTl!.fromTo(
            groupEl,
            {
              rotation: -spec.rotation * 0.5,
              y: -spec.y * 0.5,
            },
            {
              rotation: spec.rotation,
              y: spec.y,
              duration: spec.duration,
              ease: "sine.inOut",
              force3D: true,
            },
            spec.offset
          );
        });
      });

      // 4. Master Pinned Scroll Choreography (0.00 -> 1.00 = 0% -> 100% across +=380%)
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=380%",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          onLeave: () => {
            breezeTl?.pause();
          },
          onEnterBack: () => {
            breezeTl?.resume();
          },
        },
      });

      // -----------------------------------------------------------------------
      // PHASE 1 (0%–10%): Initial Hero Hold & Scroll Cue Dismissal
      // -----------------------------------------------------------------------
      masterTl.to(
        scrollCue,
        {
          autoAlpha: 0,
          y: 8,
          duration: 0.08,
          ease: "power2.out",
        },
        0.02
      );

      // -----------------------------------------------------------------------
      // PHASE 2 (10%–38%): Canopy Convergence & Dark Green Shift (#F0F1EC -> #060D09)
      // -----------------------------------------------------------------------
      masterTl.to(
        heroContainer,
        {
          scale: 0.92,
          autoAlpha: 0,
          duration: 0.16,
          ease: "power2.inOut",
        },
        0.1
      );

      masterTl.to(
        section,
        {
          backgroundColor: "#060D09",
          duration: 0.26,
          ease: "power1.inOut",
        },
        0.1
      );

      // Staggered convergence across the 8 canopy layers driven by data-depth (0.15 -> 0.95)
      const leftCanopyGroups = gsap.utils.toArray<SVGGElement>(
        LEFT_CANOPY_IDS.join(", "),
        canopyLayer
      );
      const rightCanopyGroups = gsap.utils.toArray<SVGGElement>(
        RIGHT_CANOPY_IDS.join(", "),
        canopyLayer
      );

      [...leftCanopyGroups, ...rightCanopyGroups].forEach((groupEl) => {
        const depth = parseFloat(groupEl.dataset.depth || "0.5");
        // Foreground (0.95) sweeps faster (0.20s) while deep background (0.15) finishes right at 0.38
        const layerDuration = gsap.utils.clamp(0.2, 0.28, 0.295 - depth * 0.1);
        const targetX = leftCanopyGroups.includes(groupEl) ? 5 : -5;

        masterTl.to(
          groupEl,
          {
            xPercent: targetX,
            duration: layerDuration,
            ease: "power2.inOut",
            force3D: true,
          },
          0.1
        );
      });

      // Subtle dappled forest depth veil settling over the converged canopy for text contrast
      masterTl.to(
        canopyAtmosphere,
        {
          autoAlpha: 1,
          duration: 0.1,
          ease: "power2.out",
        },
        0.3
      );

      // -----------------------------------------------------------------------
      // PHASE 3 (38%–68%): Stats Over the Same Canopy + Fade Upward (65%–72%)
      // -----------------------------------------------------------------------
      const gridRules = gsap.utils.toArray<HTMLElement>(
        ".canopy-stage-rule",
        statsStage
      );
      const metricCards = gsap.utils.toArray<HTMLElement>(
        ".canopy-stage-metric",
        statsStage
      );

      gsap.set(gridRules, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(metricCards, { y: 26, autoAlpha: 0 });

      masterTl.to(
        gridRules,
        {
          scaleX: 1,
          duration: 0.08,
          stagger: 0.02,
          ease: "power3.out",
        },
        0.38
      );

      masterTl.to(
        metricCards,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.11,
          stagger: 0.025,
          ease: "power3.out",
        },
        0.4
      );

      // Gentle upward dissolution at 65%–72%
      masterTl.to(
        metricCards,
        {
          y: -28,
          autoAlpha: 0,
          duration: 0.07,
          stagger: 0.01,
          ease: "power2.in",
        },
        0.65
      );

      masterTl.to(
        gridRules,
        {
          autoAlpha: 0,
          duration: 0.05,
          ease: "power2.in",
        },
        0.67
      );

      // -----------------------------------------------------------------------
      // PHASE 4 (72%–100%): About Us Manifesto Over the Same Canopy
      // -----------------------------------------------------------------------
      gsap.set(thesisStage, { autoAlpha: 1 });
      gsap.set(thesisEyebrow, { y: 14, autoAlpha: 0 });

      masterTl.to(
        thesisEyebrow,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.05,
          ease: "power3.out",
        },
        0.72
      );

      let manifestoTween: gsap.core.Tween | null = null;

      const manifestoSplit = SplitText.create(thesisManifesto, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          if (manifestoTween) {
            masterTl.remove(manifestoTween);
            manifestoTween.kill();
          }

          gsap.set(self.lines, { yPercent: 105, autoAlpha: 0 });

          manifestoTween = gsap.to(self.lines, {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.14,
            stagger: 0.024,
            ease: "power4.out",
          });

          masterTl.add(manifestoTween, 0.75);
        },
      });

      // Hold the completed dark green #060D09 canopy frame through 100%
      masterTl.to({}, { duration: 0.08 }, 0.92);

      return () => {
        if (manifestoTween) {
          manifestoTween.kill();
        }
        breezeTl?.kill();
        heroSplit.revert();
        manifestoSplit.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="act-1-2-canopy-stage"
      aria-label="Susa Ventures — Canopy Entrance, Track Record & Thesis"
      className="relative h-screen w-full overflow-hidden bg-[#F0F1EC] text-[#18221F] select-none"
    >
      {/* =====================================================================
          PERSISTENT SINGLE-INSTANCE FULL-VIEWPORT CANOPY LAYER
      ===================================================================== */}
      <div
        ref={canopyLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 z-10 h-[calc(100%+2rem)] w-[calc(100%+2rem)] will-change-transform"
      >
        <CanopyWipeSvg className="h-full w-full" />
      </div>

      {/* Subtle Dappled Nocturnal Vignette Over Converged Canopy */}
      <div
        ref={canopyAtmosphereRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-15 opacity-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(6, 13, 9, 0.56) 0%, rgba(6, 13, 9, 0.24) 62%, rgba(6, 13, 9, 0.62) 100%)",
        }}
      />

      {/* =====================================================================
          PHASE 1 (0%–10%): DEAD-CENTER ARCHIVAL HERO WORDMARK
      ===================================================================== */}
      <div
        ref={heroContainerRef}
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center will-change-transform"
      >
        <h1
          ref={heroTitleRef}
          className="font-serif text-4xl md:text-6xl tracking-[0.26em] uppercase font-normal text-[#18221F]"
        >
          Susa Ventures
        </h1>
      </div>

      {/* Minimal Bottom Scroll Cue */}
      <div
        ref={scrollCueRef}
        className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-3 opacity-0"
      >
        <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#18221F]/65">
          Scroll to enter
        </span>
        <span
          aria-hidden="true"
          className="block h-8 w-px bg-[#18221F]/35"
        />
      </div>

      {/* =====================================================================
          PHASE 3 (38%–68%): CORE METRICS OVER THE CONVERGED CANOPY
      ===================================================================== */}
      <div
        ref={statsStageRef}
        className="pointer-events-none absolute inset-0 z-20 mx-auto flex h-full w-full max-w-6xl flex-col justify-center px-6 sm:px-10 lg:px-12"
      >
        {/* Top 1px Sage Hairline */}
        <div
          aria-hidden="true"
          className="canopy-stage-rule h-px w-full bg-[rgba(184,212,190,0.16)]"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_METRICS.map((metric, idx) => {
            const borderClasses = [
              idx < 3 ? "border-b" : "",
              idx === 0 ? "sm:border-r lg:border-b-0" : "",
              idx === 1 ? "lg:border-r lg:border-b-0" : "",
              idx === 2 ? "sm:border-b-0 sm:border-r" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <article
                key={metric.index}
                className={`canopy-stage-metric flex flex-col justify-between px-6 py-8 sm:px-8 sm:py-12 lg:px-8 lg:py-14 border-[rgba(184,212,190,0.16)] ${borderClasses}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rotate-45 bg-[#C5A059]"
                  />
                  <span className="font-mono text-[11px] tracking-[0.22em] text-[#C5A059]/90 uppercase">
                    {metric.index}
                  </span>
                </div>

                <div className="my-5 sm:my-8">
                  <p className="font-serif text-4xl md:text-6xl font-normal tracking-[-0.01em] text-[#EAEFE9]">
                    {metric.figure}
                  </p>
                </div>

                <p className="font-mono text-xs uppercase tracking-[0.2em] leading-relaxed text-[#8CA394]">
                  {metric.label}
                </p>
              </article>
            );
          })}
        </div>

        {/* Bottom 1px Sage Hairline */}
        <div
          aria-hidden="true"
          className="canopy-stage-rule h-px w-full bg-[rgba(184,212,190,0.16)]"
        />
      </div>

      {/* =====================================================================
          PHASE 4 (72%–100%): DAY-ZERO MANIFESTO OVER THE CONVERGED CANOPY
      ===================================================================== */}
      <div
        ref={thesisStageRef}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 sm:px-10 opacity-0"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <div
            ref={thesisEyebrowRef}
            className="mb-7 inline-flex items-center gap-3"
          >
            <span
              aria-hidden="true"
              className="h-px w-6 bg-[#C5A059]/65"
            />
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#C5A059]">
              OUR CONVICTION
            </span>
            <span
              aria-hidden="true"
              className="h-px w-6 bg-[#C5A059]/65"
            />
          </div>

          <p
            ref={thesisManifestoRef}
            className="font-serif text-2xl md:text-4xl font-normal leading-[1.35] text-[#EAEFE9] max-w-4xl mx-auto text-center"
          >
            Susa Ventures is an early-stage venture capital firm partnering with
            technical and visionary founders from Day Zero. We invest at the
            Pre-Seed and Seed stages in companies that grow stronger, smarter,
            and harder to replicate with every customer and byte of data.
          </p>
        </div>
      </div>
    </section>
  );
}