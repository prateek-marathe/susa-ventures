"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { BanyanVolcanoSvg } from "@/components/svg/BanyanVolcanoSvg";
import {
  RiggedGorillaSvg,
  GorillaPunchFistSvg,
} from "@/components/svg/RiggedGorillaSvg";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

export function Act3_BurnSwingPunch() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const volcanoLayerRef = useRef<HTMLDivElement | null>(null);
  const gorillaActorRef = useRef<HTMLDivElement | null>(null);
  const punchFistRef = useRef<HTMLDivElement | null>(null);
  const shockwavePrimaryRef = useRef<HTMLSpanElement | null>(null);
  const shockwaveSecondaryRef = useRef<HTMLSpanElement | null>(null);
  const darkVeilRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stageWrapper = stageWrapperRef.current;
      const volcanoLayer = volcanoLayerRef.current;
      const gorillaActor = gorillaActorRef.current;
      const punchFist = punchFistRef.current;
      const shockwavePrimary = shockwavePrimaryRef.current;
      const shockwaveSecondary = shockwaveSecondaryRef.current;
      const darkVeil = darkVeilRef.current;

      if (
        !section ||
        !stageWrapper ||
        !volcanoLayer ||
        !gorillaActor ||
        !punchFist ||
        !shockwavePrimary ||
        !shockwaveSecondary ||
        !darkVeil
      ) {
        return;
      }

      const banyanRootGroup =
        volcanoLayer.querySelector<SVGGElement>("#banyan-root-group");
      const swingPath =
        volcanoLayer.querySelector<SVGPathElement>("#banyan-swing-path");
      const lavaVeins = volcanoLayer.querySelector<SVGGElement>(
        "#volcano-lava-veins"
      );
      const gorillaSwingArm =
        gorillaActor.querySelector<SVGGElement>("#gorilla-arm-swing");

      // 1. Clean Archival Light Paper Initial State
      gsap.set(stageWrapper, { x: 0, y: 0 });
      gsap.set(volcanoLayer, { opacity: 1 });
      gsap.set(gorillaActor, {
        opacity: 1,
        scale: 1,
        transformOrigin: "50% 55%",
      });

      // Keep the banyan branch positioned cleanly on the left side
      if (banyanRootGroup) {
        gsap.set(banyanRootGroup, {
          x: -72,
          transformOrigin: "0% 0%",
        });
      }

      // Pin the right arm at its exact SVG shoulder socket (443.5, 272.5) and keep it
      // in its normal resting pose (no rotation or detachment during swing).
      if (gorillaSwingArm) {
        gsap.set(gorillaSwingArm, { clearProps: "transformOrigin" });
        gsap.set(gorillaSwingArm, {
          svgOrigin: "443.5 272.5",
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          skewY: 0,
        });
      }

      // Separate center punch fist SVG starts hidden at screen center
      gsap.set(punchFist, {
        scale: 0.12,
        opacity: 0,
        transformOrigin: "50% 50%",
      });

      // Keep volcano lava veins hidden at opacity: 0
      if (lavaVeins) {
        gsap.set(lavaVeins, { opacity: 0 });
      }

      // Concentric screen-center shockwave rings start hidden at scale: 0.1, opacity: 0
      gsap.set([shockwavePrimary, shockwaveSecondary], {
        scale: 0.1,
        opacity: 0,
      });

      // Dark veil initially clipped to 0% at screen-center impact origin (50%, 50%)
      gsap.set(darkVeil, {
        clipPath: "circle(0% at 50% 50%)",
      });

      // Position gorilla actor at top-left start of #banyan-swing-path and measure
      // horizontal offset so the post-swing drop lands squarely on the mountain center.
      let centerLandingDeltaX = 0;
      if (swingPath) {
        gsap.set(gorillaActor, {
          rotation: -16,
          motionPath: {
            path: swingPath,
            align: swingPath,
            alignOrigin: [0.5, 0.22],
            autoRotate: false,
            start: 0,
            end: 0,
          },
        });

        const stageRect = stageWrapper.getBoundingClientRect();
        const totalLen = swingPath.getTotalLength();
        const endPt = swingPath.getPointAtLength(totalLen);
        const ctm = swingPath.getScreenCTM();
        if (ctm && stageRect.width > 0) {
          const endScreenX = endPt.x * ctm.a + endPt.y * ctm.c + ctm.e;
          const stageCenterX = stageRect.left + stageRect.width * 0.5;
          centerLandingDeltaX = stageCenterX - endScreenX;
        }
      }

      // Subtle ambient sway on the left banyan aerial root (paused when offscreen)
      const mm = gsap.matchMedia();
      let rootSwayTween: gsap.core.Tween | null = null;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!banyanRootGroup) return;
        gsap.set(banyanRootGroup, {
          rotation: -1.4,
        });
        rootSwayTween = gsap.to(banyanRootGroup, {
          rotation: 1.4,
          duration: 4.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      // 2. Master Pinned Scroll Choreography (0.00 -> 1.00 across +=280%)
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=280%",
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

      // Anchor full 0% -> 100% normalized timeline duration
      masterTl.to({}, { duration: 1, ease: "none" }, 0);

      // ---------------------------------------------------------------------
      // PHASE 1 (0%–42%): Banyan Root Swing on Left Branch (Arm Normal & Attached)
      // ---------------------------------------------------------------------
      if (swingPath) {
        masterTl.to(
          gorillaActor,
          {
            motionPath: {
              path: swingPath,
              align: swingPath,
              alignOrigin: [0.5, 0.22],
              autoRotate: false,
            },
            duration: 0.42,
            ease: "power1.inOut",
          },
          0
        );
      }

      // Natural pendulum tilt: -16deg -> +11deg -> 0deg
      masterTl.to(
        gorillaActor,
        {
          keyframes: [
            { rotation: 11, duration: 0.25, ease: "sine.inOut" },
            { rotation: 0, duration: 0.17, ease: "power2.out" },
          ],
        },
        0
      );

      // ---------------------------------------------------------------------
      // PHASE 2 (42%–55%): Land Squarely on Mountain Center
      // ---------------------------------------------------------------------
      masterTl.to(
        gorillaActor,
        {
          x: `+=${centerLandingDeltaX}`,
          y: "+=18",
          duration: 0.07,
          ease: "power2.inOut",
        },
        0.42
      );

      // Subtle grounded landing settle (keeps torso, arms & legs unified)
      masterTl.to(
        gorillaActor,
        {
          keyframes: [
            { scaleY: 0.94, scaleX: 1.03, duration: 0.025, ease: "power2.out" },
            { scaleY: 1, scaleX: 1, duration: 0.035, ease: "back.out(2)" },
          ],
        },
        0.49
      );

      // ---------------------------------------------------------------------
      // PHASE 3 (55%–72%): Arm Scales & Skews Toward Screen Center + Fist Impact
      // ---------------------------------------------------------------------
      // Keep shoulder locked at (443.5, 272.5) while foreshortening (scaleX/scaleY)
      // and angling (skewX/skewY) the forearm & fist directly toward screen center.
      if (gorillaSwingArm) {
        masterTl.to(
          gorillaSwingArm,
          {
            svgOrigin: "443.5 272.5",
            keyframes: [
              // Brief anticipation compression before the strike
              {
                scaleX: 0.92,
                scaleY: 0.88,
                skewX: 6,
                skewY: 3,
                duration: 0.035,
                ease: "power2.out",
              },
              // Explosive foreshortened thrust toward screen center (50%, 50%)
              {
                scaleX: 1.5,
                scaleY: 1.36,
                skewX: -26,
                skewY: -8,
                duration: 0.035,
                ease: "power4.in",
              },
              // Follow-through hold
              {
                scaleX: 1.44,
                scaleY: 1.32,
                skewX: -24,
                skewY: -7,
                duration: 0.1,
                ease: "power2.out",
              },
            ],
          },
          0.55
        );
      }

      // Subtle body brace as the arm thrusts forward toward the screen
      masterTl.to(
        gorillaActor,
        {
          keyframes: [
            { scale: 0.97, duration: 0.035, ease: "power2.out" },
            { scale: 1.05, duration: 0.035, ease: "power3.in" },
            { scale: 1.03, duration: 0.1, ease: "power2.out" },
          ],
        },
        0.55
      );

      // Separate clenched punch fist SVG thrusts forward onto screen center (50%, 50%)
      masterTl.fromTo(
        punchFist,
        { scale: 0.12, opacity: 0 },
        {
          keyframes: [
            { scale: 1.14, opacity: 1, duration: 0.03, ease: "power4.in" },
            { scale: 1, opacity: 1, duration: 0.1, ease: "back.out(1.6)" },
          ],
        },
        0.59
      );

      // At exact screen-impact frame (~62%): Two concentric shockwave rings
      // expanding directly across the center of the screen (50%, 50%)
      masterTl.fromTo(
        shockwavePrimary,
        { scale: 0.1, opacity: 0.95 },
        {
          scale: 3.2,
          opacity: 0,
          duration: 0.13,
          ease: "power2.out",
        },
        0.62
      );

      masterTl.fromTo(
        shockwaveSecondary,
        { scale: 0.1, opacity: 0.95 },
        {
          scale: 3.2,
          opacity: 0,
          duration: 0.125,
          ease: "power2.out",
        },
        0.635
      );

      // Paired subtle screen vibration at ~62%
      masterTl.to(
        stageWrapper,
        {
          keyframes: [
            { x: -5, y: 4, duration: 0.015, ease: "none" },
            { x: 5, y: -4, duration: 0.015, ease: "none" },
            { x: -3, y: 2, duration: 0.015, ease: "none" },
            { x: 3, y: -2, duration: 0.015, ease: "none" },
            { x: 0, y: 0, duration: 0.02, ease: "power2.out" },
          ],
        },
        0.62
      );

      // ---------------------------------------------------------------------
      // PHASE 4 (72%–100%): Dark Transition from Screen-Center Impact (50%, 50%)
      // ---------------------------------------------------------------------
      masterTl.fromTo(
        darkVeil,
        { clipPath: "circle(0% at 50% 50%)" },
        {
          clipPath: "circle(150% at 50% 50%)",
          duration: 0.26,
          ease: "power2.inOut",
        },
        0.72
      );

      masterTl.to(
        [volcanoLayer, gorillaActor, punchFist],
        {
          opacity: 0,
          duration: 0.18,
          ease: "power2.in",
        },
        0.74
      );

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
      aria-label="Susa Ventures — Banyan Swing & Forward Screen Strike"
      className="relative h-screen w-full overflow-hidden bg-[#F0F1EC] text-[#18221F] select-none"
    >
      {/* =====================================================================
          ARCHIVAL LIGHT PAPER STAGE WRAPPER
          Overscaled -inset-2 (8px) prevents edge exposure during ±5px screen vibration
      ===================================================================== */}
      <div
        ref={stageWrapperRef}
        className="relative -inset-2 z-10 h-[calc(100%+1rem)] w-[calc(100%+1rem)] bg-[#F0F1EC] will-change-transform"
      >
        {/* Top-Left Banyan Aerial Root & Central Stratified Mountain */}
        <div
          ref={volcanoLayerRef}
          className="h-full w-full will-change-[opacity]"
        >
          <BanyanVolcanoSvg className="h-full w-full" />
        </div>

        {/* Articulated Silverback Gorilla Actor (#gorilla-actor) */}
        <div
          ref={gorillaActorRef}
          id="gorilla-actor"
          className="pointer-events-none absolute top-[10%] left-[4%] z-20 w-28 md:w-36 text-[#18221F] will-change-[transform,opacity]"
        >
          <RiggedGorillaSvg className="h-auto w-full" />
        </div>

        {/* Foreground Screen-Punch Fist SVG Centered on Screen (50%, 50%) */}
        <div
          ref={punchFistRef}
          id="gorilla-punch-fist"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-30 w-[32vmin] min-w-[200px] max-w-[330px] -translate-x-1/2 -translate-y-1/2 text-[#18221F] opacity-0 will-change-[transform,opacity]"
        >
          <GorillaPunchFistSvg className="h-auto w-full" />
        </div>

        {/* Two Concentric Shockwave Rings Centered Directly Across the Screen (50%, 50%) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
        >
          <span
            ref={shockwavePrimaryRef}
            className="block h-44 w-44 md:h-60 md:w-60 rounded-full border-2 border-[#18221F] opacity-0 will-change-transform"
          />
          <span
            ref={shockwaveSecondaryRef}
            className="absolute inset-0 block h-44 w-44 md:h-60 md:w-60 rounded-full border-[1.5px] border-[#18221F] opacity-0 will-change-transform"
          />
        </div>
      </div>

      {/* =====================================================================
          PUNCH-TRIGGERED DARK TRANSITION VEIL (#punch-dark-veil)
          Expands radially from the screen-center impact point (50%, 50%) to fill
          the viewport in solid #18221F ink for Act IV's light tornado.
      ===================================================================== */}
      <div
        ref={darkVeilRef}
        id="punch-dark-veil"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 bg-[#18221F] will-change-[clip-path]"
        style={{ clipPath: "circle(0% at 50% 50%)" }}
      />
    </section>
  );
}