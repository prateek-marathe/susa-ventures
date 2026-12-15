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
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const volcanoLayerRef = useRef<HTMLDivElement | null>(null);
  const gorillaActorRef = useRef<HTMLDivElement | null>(null);
  const shockwavePrimaryRef = useRef<HTMLSpanElement | null>(null);
  const shockwaveSecondaryRef = useRef<HTMLSpanElement | null>(null);
  const darkVeilRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stageWrapper = stageWrapperRef.current;
      const volcanoLayer = volcanoLayerRef.current;
      const gorillaActor = gorillaActorRef.current;
      const shockwavePrimary = shockwavePrimaryRef.current;
      const shockwaveSecondary = shockwaveSecondaryRef.current;
      const darkVeil = darkVeilRef.current;

      if (
        !section ||
        !stageWrapper ||
        !volcanoLayer ||
        !gorillaActor ||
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
      const gorillaPunchArm =
        gorillaActor.querySelector<SVGGElement>("#gorilla-arm-punch");
      const gorillaLegs =
        gorillaActor.querySelector<SVGGElement>("#gorilla-legs");
      const gorillaTorso =
        gorillaActor.querySelector<SVGGElement>("#gorilla-torso");

      // 1. Clean Archival Light Paper Initial State (No Burn Mask or Ember Ring)
      gsap.set(stageWrapper, { x: 0, y: 0 });
      gsap.set(volcanoLayer, { opacity: 1 });
      gsap.set(gorillaActor, {
        opacity: 1,
        scale: 1,
        transformOrigin: "50% 55%",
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

      // Position gorilla actor at top-left start of #banyan-swing-path
      if (swingPath) {
        gsap.set(gorillaActor, {
          rotation: -18,
          motionPath: {
            path: swingPath,
            align: swingPath,
            alignOrigin: [0.5, 0.22],
            autoRotate: false,
            start: 0,
            end: 0,
          },
        });
      }

      // Subtle ambient sway on the banyan aerial root (paused when offscreen)
      const mm = gsap.matchMedia();
      let rootSwayTween: gsap.core.Tween | null = null;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (!banyanRootGroup) return;
        gsap.set(banyanRootGroup, {
          transformOrigin: "0% 0%",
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
      // PHASE 1 (0%–45%): Banyan Root Swing via MotionPathPlugin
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
            duration: 0.45,
            ease: "power1.inOut",
          },
          0
        );
      }

      // Natural pendulum tilt: -18deg -> +12deg -> 0deg
      masterTl.to(
        gorillaActor,
        {
          keyframes: [
            { rotation: 12, duration: 0.26, ease: "sine.inOut" },
            { rotation: 0, duration: 0.19, ease: "power2.out" },
          ],
        },
        0
      );

      // Raised gripping swing arm (-22deg) across the aerial root arc
      if (gorillaSwingArm) {
        masterTl.to(
          gorillaSwingArm,
          {
            keyframes: [
              { rotation: -22, duration: 0.09, ease: "power2.out" },
              { rotation: -22, duration: 0.27, ease: "none" },
              { rotation: 4, duration: 0.09, ease: "power2.inOut" },
            ],
          },
          0
        );
      }

      // ---------------------------------------------------------------------
      // PHASE 2 (45%–55%): Mountain Peak Landing & Leg Compression
      // ---------------------------------------------------------------------
      masterTl.to(
        gorillaActor,
        {
          y: "+=18",
          duration: 0.06,
          ease: "power3.in",
        },
        0.45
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
          0.47
        );
      }

      if (gorillaTorso) {
        masterTl.to(
          gorillaTorso,
          {
            keyframes: [
              { y: 3, duration: 0.035, ease: "power2.out" },
              { y: 0, duration: 0.045, ease: "power2.out" },
            ],
          },
          0.47
        );
      }

      // ---------------------------------------------------------------------
      // PHASE 3 (55%–72%): Forward Screen Punch (Toward Viewer at 50%, 50%)
      // ---------------------------------------------------------------------
      // Rear back slightly (scale: 0.96), then lunge forward toward the front glass
      // (scale: 1.32, net y: -12 from landed summit stance) hitting at ~62%
      masterTl.to(
        gorillaActor,
        {
          keyframes: [
            {
              scale: 0.96,
              y: "+=4",
              duration: 0.05,
              ease: "power2.out",
            },
            {
              scale: 1.32,
              y: "-=16",
              duration: 0.02,
              ease: "power4.in",
            },
            {
              scale: 1.29,
              y: "-=1",
              duration: 0.1,
              ease: "power2.out",
            },
          ],
        },
        0.55
      );

      // Chamber punch arm back slightly, then drive fist forward across the chest
      // (rotation: -14deg, scale: 1.45, x: 8, y: -10) straight into the camera lens
      if (gorillaPunchArm) {
        masterTl.to(
          gorillaPunchArm,
          {
            keyframes: [
              {
                rotation: -38,
                scale: 0.92,
                x: -4,
                y: 4,
                duration: 0.05,
                ease: "power2.out",
              },
              {
                rotation: -14,
                scale: 1.45,
                x: 8,
                y: -10,
                duration: 0.02,
                ease: "power4.in",
              },
              {
                rotation: -12,
                scale: 1.42,
                x: 7,
                y: -9,
                duration: 0.1,
                ease: "power2.out",
              },
            ],
          },
          0.55
        );
      }

      // Subtle forward torso lean into the screen strike
      if (gorillaTorso) {
        masterTl.to(
          gorillaTorso,
          {
            keyframes: [
              { rotation: -5, duration: 0.05, ease: "power2.out" },
              { rotation: 4, duration: 0.02, ease: "power4.in" },
              { rotation: 2, duration: 0.1, ease: "power2.out" },
            ],
          },
          0.55
        );
      }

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
        [volcanoLayer, gorillaActor],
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