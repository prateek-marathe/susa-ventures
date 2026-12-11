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

const LEFT_PERIMETER_LAYERS = [
  { id: "#canopy-left-1", xPercent: -24 },
  { id: "#canopy-left-2", xPercent: -20 },
  { id: "#canopy-left-3", xPercent: -16 },
  { id: "#canopy-left-4", xPercent: -12 },
] as const;

const RIGHT_PERIMETER_LAYERS = [
  { id: "#canopy-right-1", xPercent: 24 },
  { id: "#canopy-right-2", xPercent: 20 },
  { id: "#canopy-right-3", xPercent: 16 },
  { id: "#canopy-right-4", xPercent: 12 },
] as const;

export function Act2_StatsThesis() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canopyParallaxRef = useRef<HTMLDivElement | null>(null);
  const statsStageRef = useRef<HTMLDivElement | null>(null);
  const thesisStageRef = useRef<HTMLDivElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const thesisParagraphRef = useRef<HTMLParagraphElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const canopyParallax = canopyParallaxRef.current;
      const statsStage = statsStageRef.current;
      const thesisStage = thesisStageRef.current;
      const eyebrow = eyebrowRef.current;
      const thesisParagraph = thesisParagraphRef.current;

      if (
        !section ||
        !canopyParallax ||
        !statsStage ||
        !thesisStage ||
        !eyebrow ||
        !thesisParagraph
      ) {
        return;
      }

      // Frame the perimeter with the nocturnal canopy layers while opening
      // a clear central clearing for the metrics and Day-Zero thesis.
      LEFT_PERIMETER_LAYERS.forEach(({ id, xPercent }) => {
        const el = canopyParallax.querySelector(id);
        if (el) gsap.set(el, { xPercent, force3D: true });
      });
      RIGHT_PERIMETER_LAYERS.forEach(({ id, xPercent }) => {
        const el = canopyParallax.querySelector(id);
        if (el) gsap.set(el, { xPercent, force3D: true });
      });

      const mm = gsap.matchMedia();

      // Continuous gentle breeze sway on inner canopy foliage paths
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const leftPaths = gsap.utils.toArray<SVGPathElement>(
          LEFT_PERIMETER_LAYERS.map((l) => `${l.id} path`).join(", "),
          canopyParallax
        );
        const rightPaths = gsap.utils.toArray<SVGPathElement>(
          RIGHT_PERIMETER_LAYERS.map((l) => `${l.id} path`).join(", "),
          canopyParallax
        );

        leftPaths.forEach((pathEl) => {
          gsap.set(pathEl, { transformOrigin: "0% 50%" });
          gsap.to(pathEl, {
            rotation: () => gsap.utils.random(-2.2, 2.2),
            skewX: () => gsap.utils.random(-1.1, 1.1),
            duration: () => gsap.utils.random(4.2, 6.4),
            delay: () => gsap.utils.random(0, 2.5),
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        });

        rightPaths.forEach((pathEl) => {
          gsap.set(pathEl, { transformOrigin: "100% 50%" });
          gsap.to(pathEl, {
            rotation: () => gsap.utils.random(-2.2, 2.2),
            skewX: () => gsap.utils.random(-1.1, 1.1),
            duration: () => gsap.utils.random(4.2, 6.4),
            delay: () => gsap.utils.random(0, 2.5),
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        });
      });

      // Master Pinned Two-Stage Scroll Choreography
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=260%",
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
        },
      });

      // Subtle vertical scroll parallax drift across the perimeter canopy
      masterTl.fromTo(
        canopyParallax,
        { yPercent: 0 },
        { yPercent: -8, duration: 1, ease: "none" },
        0
      );

      // -----------------------------------------------------------------------
      // STAGE 1 (0%–50%): The 4 Core Metrics Architectural Grid
      // -----------------------------------------------------------------------
      const gridRules = gsap.utils.toArray<HTMLElement>(
        ".act2-grid-rule",
        statsStage
      );
      const metricCards = gsap.utils.toArray<HTMLElement>(
        ".act2-metric-card",
        statsStage
      );

      gsap.set(gridRules, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(metricCards, { y: 28, autoAlpha: 0 });

      masterTl.to(
        gridRules,
        {
          scaleX: 1,
          duration: 0.16,
          stagger: 0.04,
          ease: "power3.out",
        },
        0.02
      );

      masterTl.to(
        metricCards,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.22,
          stagger: 0.055,
          ease: "power3.out",
        },
        0.05
      );

      // -----------------------------------------------------------------------
      // TRANSITION (40%–54%): Stats Dissolve Upward into Canopy Mist
      // -----------------------------------------------------------------------
      masterTl.to(
        metricCards,
        {
          y: -30,
          autoAlpha: 0,
          duration: 0.09,
          stagger: 0.015,
          ease: "power2.in",
        },
        0.4
      );

      masterTl.to(
        gridRules,
        {
          autoAlpha: 0,
          duration: 0.08,
          ease: "power2.in",
        },
        0.43
      );

      masterTl.set(statsStage, { pointerEvents: "none" }, 0.54);

      // -----------------------------------------------------------------------
      // STAGE 2 (55%–100%): Centered About Us / Day-Zero Thesis
      // -----------------------------------------------------------------------
      gsap.set(thesisStage, { autoAlpha: 1 });
      gsap.set(eyebrow, { y: 14, autoAlpha: 0 });

      masterTl.to(
        eyebrow,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.09,
          ease: "power3.out",
        },
        0.55
      );

      let thesisLinesTween: gsap.core.Tween | null = null;

      const split = SplitText.create(thesisParagraph, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          if (thesisLinesTween) {
            masterTl.remove(thesisLinesTween);
            thesisLinesTween.kill();
          }

          gsap.set(self.lines, { yPercent: 105, autoAlpha: 0 });

          thesisLinesTween = gsap.to(self.lines, {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.16,
            stagger: { amount: 0.14 },
            ease: "power4.out",
          });

          masterTl.add(thesisLinesTween, 0.59);
        },
      });

      return () => {
        if (thesisLinesTween) {
          thesisLinesTween.kill();
        }
        split.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="act-2-stats-thesis"
      aria-label="Susa Ventures — Track Record & Day-Zero Thesis"
      className="relative h-screen w-full overflow-hidden bg-[#060D09] text-[#EAEFE9]"
    >
      {/* Faint #C5A059 (4% Opacity) Dappled Canopy Light Radial Glow in Center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(197, 160, 89, 0.04) 0%, rgba(197, 160, 89, 0.015) 38%, rgba(6, 13, 9, 0) 72%)",
        }}
      />

      {/* Subtle Darker Perimeter Canopy Framing Layer (opacity: 0.45, yPercent: -8 parallax) */}
      <div
        ref={canopyParallaxRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-12 inset-x-0 z-10 h-[calc(100%+6rem)] w-full opacity-45 will-change-transform"
      >
        <CanopyWipeSvg className="h-full w-full" />
      </div>

      {/* Soft Nocturnal Vignette to Keep Center Typography Razor-Legible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(6, 13, 9, 0.58) 0%, rgba(6, 13, 9, 0.22) 64%, rgba(6, 13, 9, 0.65) 100%)",
        }}
      />

      {/* =====================================================================
          STAGE 1 (0%–50%): THE 4 CORE METRICS ARCHITECTURAL GRID
      ===================================================================== */}
      <div
        ref={statsStageRef}
        className="relative z-20 mx-auto flex h-full w-full max-w-6xl flex-col justify-center px-6 sm:px-10 lg:px-12"
      >
        {/* Top 1px Sage Hairline */}
        <div
          aria-hidden="true"
          className="act2-grid-rule h-px w-full bg-[rgba(184,212,190,0.14)]"
        />

        {/* 2x2 (sm/md) -> 4-Column (lg) Grid Separated by 1px Sage Hairlines */}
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
                className={`act2-metric-card flex flex-col justify-between px-6 py-9 sm:px-8 sm:py-12 lg:px-8 lg:py-14 border-[rgba(184,212,190,0.14)] ${borderClasses}`}
              >
                {/* Subtle #C5A059 Accent Marker Header */}
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rotate-45 bg-[#C5A059]"
                  />
                  <span className="font-mono text-[11px] tracking-[0.22em] text-[#C5A059]/90 uppercase">
                    {metric.index}
                  </span>
                </div>

                {/* Large Serif Figure */}
                <div className="my-6 sm:my-8">
                  <p className="font-serif text-4xl md:text-6xl font-normal tracking-[-0.01em] text-[#EAEFE9]">
                    {metric.figure}
                  </p>
                </div>

                {/* Monospace Metric Label */}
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
          className="act2-grid-rule h-px w-full bg-[rgba(184,212,190,0.14)]"
        />
      </div>

      {/* =====================================================================
          STAGE 2 (58%–100%): CENTERED ABOUT US / DAY-ZERO THESIS
      ===================================================================== */}
      <div
        ref={thesisStageRef}
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 sm:px-10 opacity-0"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          {/* Eyebrow */}
          <div
            ref={eyebrowRef}
            className="mb-7 inline-flex items-center gap-3"
          >
            <span
              aria-hidden="true"
              className="h-px w-6 bg-[#C5A059]/60"
            />
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#C5A059]">
              OUR CONVICTION
            </span>
            <span
              aria-hidden="true"
              className="h-px w-6 bg-[#C5A059]/60"
            />
          </div>

          {/* Centered Day-Zero Thesis Paragraph */}
          <p
            ref={thesisParagraphRef}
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