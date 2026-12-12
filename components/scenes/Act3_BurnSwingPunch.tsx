"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { BanyanVolcanoSvg } from "@/components/svg/BanyanVolcanoSvg";
import { RiggedGorillaSvg } from "@/components/svg/RiggedGorillaSvg";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

export function Act3_BurnSwingPunch() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lightStageRef = useRef<HTMLDivElement | null>(null);
  const gorillaActorRef = useRef<HTMLDivElement | null>(null);
  const burnEmberRingRef = useRef<SVGGElement | null>(null);
  const shockwaveRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const lightStage = lightStageRef.current;
      const gorillaActor = gorillaActorRef.current;
      const burnEmberRing = burnEmberRingRef.current;
      const shockwave = shockwaveRef.current;

      if (
        !section ||
        !lightStage ||
        !gorillaActor ||
        !burnEmberRing ||
        !shockwave
      ) {
        return;
      }

      const banyanRootGroup =
        lightStage.querySelector<SVGGElement>("#banyan-root-group");
      const swingPath =
        lightStage.querySelector<SVGPathElement>("#banyan-swing-path");
      const lavaVeins = lightStage.querySelector<SVGGElement>(
        "#volcano-lava-veins"
      );
      const gorillaSwingArm =
        gorillaActor.querySelector<SVGGElement>("#gorilla-arm-swing");
      const gorillaPunchArm =
        gorillaActor.querySelector<SVGGElement>("#gorilla-arm-punch");
      const gorillaLegs =
        gorillaActor.querySelector<SVGGElement>("#gorilla-legs");
      const gorillaTorso =
        gorillaActor.querySelector<SVGGElement>("#gorilla-torso");
      const shockwaveRings = gsap.utils.toArray<HTMLSpanElement>(
        ".act3-shockwave-ring",
        shockwave
      );

      // 1. Initial States
      gsap.set(lightStage, {
        clipPath: "circle(0% at 22% 18%)",
        x: 0,
        y: 0,
      });

      gsap.set(burnEmberRing, {
        scale: 0,
        autoAlpha: 1,
        transformOrigin: "0px 0px",
      });

      gsap.set(shockwaveRings, {
        scale: 0,
        autoAlpha: 0,
      });

      if (lavaVeins) {
        gsap.set(lavaVeins, { opacity: 0 });
      }

      // Align gorilla actor cleanly to the top-left origin of #banyan-swing-path
      const alignGorillaToStart = () => {
        if (!swingPath) return;
        gsap.set(gorillaActor, {
          rotation: -18,
          motionPath: {
            path: swingPath,
            align: swingPath,
            alignOrigin: [0.55, 0.14],
            autoRotate: false,
            start: 0,
            end: 0,
          },
        });
      };

      alignGorillaToStart();

      // 2. Subtle Ambient Banyan Root Sway (Paused When Offscreen)
      const mm = gsap.matchMedia();
      let rootSwayTween: gsap.core.Tween | null = null;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!banyanRootGroup) return;
        gsap.set(banyanRootGroup, {
          transformOrigin: "0% 0%",
          rotation: -1.5,
        });
        rootSwayTween = gsap.to(banyanRootGroup, {
          rotation: 1.5,
          duration: 4.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      // 3. Master Pinned Scroll-Scrubbed Choreography (0.00 -> 1.00 = 0% -> 100%)
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => rootSwayTween?.resume(),
          onEnterBack: () => rootSwayTween?.resume(),
          onLeave: () => rootSwayTween?.pause(),
          onLeaveBack: () => rootSwayTween?.pause(),
        },
      });

      // Exact 0% -> 100% timeline duration anchor
      masterTl.to({}, { duration: 1, ease: "none" }, 0);

      // ---------------------------------------------------------------------
      // PHASE 1 (0%–32%): Paper Burn Reveal
      // ---------------------------------------------------------------------
      masterTl.fromTo(
        lightStage,
        { clipPath: "circle(0% at 22% 18%)" },
        {
          clipPath: "circle(150% at 22% 18%)",
          duration: 0.32,
          ease: "power1.inOut",
        },
        0
      );

      masterTl.fromTo(
        burnEmberRing,
        { scale: 0, autoAlpha: 1 },
        {
          scale: 1,
          duration: 0.32,
          ease: "power1.inOut",
        },
        0
      );

      // Fade the glowing ember rim out right as it clears the viewport corners
      masterTl.to(
        burnEmberRing,
        {
          autoAlpha: 0,
          duration: 0.06,
          ease: "power2.out",
        },
        0.27
      );

      // ---------------------------------------------------------------------
      // PHASE 2 (30%–68%): Banyan Root Swing via MotionPathPlugin
      // ---------------------------------------------------------------------
      if (swingPath) {
        masterTl.to(
          gorillaActor,
          {
            motionPath: {
              path: swingPath,
              align: swingPath,
              alignOrigin: [0.55, 0.14],
              autoRotate: false,
            },
            duration: 0.38,
            ease: "power1.inOut",
          },
          0.3
        );
      }

      // Pendulum arc rotation: -18deg -> +14deg -> 0deg
      masterTl.to(
        gorillaActor,
        {
          keyframes: [
            { rotation: 14, duration: 0.22, ease: "sine.inOut" },
            { rotation: 0, duration: 0.16, ease: "power2.out" },
          ],
        },
        0.3
      );

      // Tilt #gorilla-arm-swing upward (-22deg) to grip the aerial root, then release
      if (gorillaSwingArm) {
        masterTl.to(
          gorillaSwingArm,
          {
            keyframes: [
              { rotation: -22, duration: 0.08, ease: "power2.out" },
              { rotation: -24, duration: 0.22, ease: "none" },
              { rotation: 6, duration: 0.08, ease: "power2.inOut" },
            ],
          },
          0.3
        );
      }

      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const landingDropY = isMobile ? "+=26" : "+=10";

      // ---------------------------------------------------------------------
      // PHASE 3 (68%–76%): Volcano Summit Landing
      // ---------------------------------------------------------------------
      masterTl.to(
        gorillaActor,
        {
          y: landingDropY,
          duration: 0.08,
          ease: "power3.in",
        },
        0.68
      );

      if (gorillaLegs) {
        masterTl.to(
          gorillaLegs,
          {
            keyframes: [
              { scaleY: 0.86, duration: 0.035, ease: "power2.out" },
              { scaleY: 1, duration: 0.045, ease: "back.out(2)" },
            ],
          },
          0.71
        );
      }

      if (gorillaTorso) {
        masterTl.to(
          gorillaTorso,
          {
            keyframes: [
              { y: 4, duration: 0.035, ease: "power2.out" },
              { y: 0, duration: 0.045, ease: "power2.out" },
            ],
          },
          0.71
        );
      }

      // ---------------------------------------------------------------------
      // PHASE 4 (76%–100%): Screen Punch & Magma Ignition
      // ---------------------------------------------------------------------
      if (gorillaPunchArm) {
        // Wind-up raise (-55deg) from 76% -> 83%, then heavy slam (38deg, scale: 1.15) at ~84%
        masterTl.to(
          gorillaPunchArm,
          {
            keyframes: [
              {
                rotation: -55,
                scale: 1.04,
                duration: 0.07,
                ease: "power2.out",
              },
              {
                rotation: 38,
                scale: 1.15,
                duration: 0.025,
                ease: "power4.in",
              },
              {
                rotation: 32,
                scale: 1.1,
                duration: 0.145,
                ease: "power2.out",
              },
            ],
          },
          0.76
        );
      }

      // Damped camera shake on #act3-light-stage at exact punch impact (~84%)
      masterTl.to(
        lightStage,
        {
          keyframes: [
            { x: -7, y: 5, duration: 0.015, ease: "none" },
            { x: 7, y: -5, duration: 0.015, ease: "none" },
            { x: -4, y: 2, duration: 0.015, ease: "none" },
            { x: 3, y: -1, duration: 0.015, ease: "none" },
            { x: 0, y: 0, duration: 0.02, ease: "power2.out" },
          ],
        },
        0.84
      );

      // Expand concentric #punch-shockwave rings from (50%, 56%)
      shockwaveRings.forEach((ringEl, idx) => {
        const ringDelay = 0.84 + idx * 0.015;
        masterTl.fromTo(
          ringEl,
          { scale: 0, autoAlpha: 1 },
          {
            scale: 2.6,
            autoAlpha: 0,
            duration: 0.13,
            ease: "power2.out",
          },
          ringDelay
        );
      });

      // Reveal #volcano-lava-veins with a pulsing amber magma glow ready for Act IV
      if (lavaVeins) {
        masterTl.to(
          lavaVeins,
          {
            keyframes: [
              { opacity: 1, duration: 0.04, ease: "power2.out" },
              { opacity: 0.72, duration: 0.04, ease: "sine.inOut" },
              { opacity: 1, duration: 0.04, ease: "sine.inOut" },
              { opacity: 0.85, duration: 0.04, ease: "sine.inOut" },
            ],
          },
          0.84
        );
      }

      return () => {
        rootSwayTween?.kill();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="act-3-burn-swing-punch"
      aria-label="Susa Ventures — Paper Burn, Banyan Swing & Volcanic Impact"
      className="relative h-screen w-full overflow-hidden bg-[#060D09] select-none"
    >
      {/* =====================================================================
          LIGHT ARCHIVAL STAGE (#act3-light-stage)
          Initially clipped to circle(0% at 22% 18%) and expanded on scroll.
          Overscaled -inset-3 (12px) prevents edge gaps during ±7px camera shake.
      ===================================================================== */}
      <div
        ref={lightStageRef}
        id="act3-light-stage"
        className="absolute -inset-3 z-10 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] bg-[#F0F1EC] text-[#18221F] will-change-[clip-path,transform]"
        style={{ clipPath: "circle(0% at 22% 18%)" }}
      >
        {/* Top-Left Banyan Aerial Root & Central Stratified Volcano */}
        <BanyanVolcanoSvg className="h-full w-full" />

        {/* Articulated Silverback Gorilla Actor */}
        <div
          ref={gorillaActorRef}
          id="gorilla-actor"
          className="pointer-events-none absolute top-[10%] left-[4%] z-20 w-28 md:w-36 text-[#18221F] will-change-transform"
        >
          <RiggedGorillaSvg className="h-auto w-full drop-shadow-[0_6px_14px_rgba(24,34,31,0.14)]" />
        </div>
      </div>

      {/* =====================================================================
          EMBER BURN RIM OVERLAY
          Organic jagged ember halo centered at (22%, 18%) expanding in sync
          with the light stage clip-path circle.
      ===================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        <svg
          viewBox="-500 -500 1000 1000"
          className="absolute top-[18%] left-[22%] h-[280vmax] w-[280vmax] -translate-x-1/2 -translate-y-1/2 overflow-visible"
        >
          <defs>
            {/* Organic displacement filter for charred, jagged ember edge */}
            <filter
              id="act3-ember-turbulence"
              x="-25%"
              y="-25%"
              width="150%"
              height="150%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.032"
                numOctaves="3"
                seed="11"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="18"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feGaussianBlur
                in="displaced"
                stdDeviation="3.5"
                result="warmGlow"
              />
              <feMerge>
                <feMergeNode in="warmGlow" />
                <feMergeNode in="displaced" />
              </feMerge>
            </filter>
          </defs>

          <g
            ref={burnEmberRingRef}
            id="burn-ember-ring"
            filter="url(#act3-ember-turbulence)"
            style={{ transformOrigin: "0px 0px" }}
          >
            {/* Warm #D96B27 Outer Smoldering Ember Halo */}
            <circle
              cx="0"
              cy="0"
              r="382"
              fill="none"
              stroke="#D96B27"
              strokeWidth="9"
              strokeOpacity="0.65"
            />
            {/* Crisp Incandescent #C5A059 Inner Burn Rim */}
            <circle
              cx="0"
              cy="0"
              r="378"
              fill="none"
              stroke="#C5A059"
              strokeWidth="4"
              strokeOpacity="0.95"
            />
          </g>
        </svg>
      </div>

      {/* =====================================================================
          IMPACT SHOCKWAVE OVERLAY (#punch-shockwave)
          Centered over the volcano summit (50%, 56%)
      ===================================================================== */}
      <div
        ref={shockwaveRef}
        id="punch-shockwave"
        aria-hidden="true"
        className="pointer-events-none absolute top-[56%] left-[50%] z-30 -translate-x-1/2 -translate-y-1/2"
      >
        <span className="act3-shockwave-ring block h-44 w-44 md:h-60 md:w-60 rounded-full border-2 border-[#18221F]/40 opacity-0 will-change-transform" />
        <span className="act3-shockwave-ring absolute inset-0 block h-44 w-44 md:h-60 md:w-60 rounded-full border border-[#C5A059] shadow-[0_0_24px_rgba(197,160,89,0.45)] opacity-0 will-change-transform" />
      </div>
    </section>
  );
}