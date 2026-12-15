"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DarkForestFooterSvg } from "@/components/svg/DarkForestFooterSvg";
import { RiggedGorillaSvg } from "@/components/svg/RiggedGorillaSvg";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface FooterLink {
  label: string;
  href: string;
}

const FOOTER_PARTNER_LINKS: FooterLink[] = [
  {
    label: "Chad Byers",
    href: "https://x.com/chadbyers",
  },
  {
    label: "Pratyush Buddiga",
    href: "https://x.com/pratyushbuddiga",
  },
  {
    label: "Misha Gordon-Rowe",
    href: "https://www.linkedin.com/in/misha-gordonrowe/",
  },
  {
    label: "Shaheer Sandhu",
    href: "https://x.com/shaheersan",
  },
];

export function Act6_InteractiveFooter() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gorillaContainerRef = useRef<HTMLDivElement | null>(null);
  const vineRopeRef = useRef<SVGSVGElement | null>(null);
  const whisperLabelRef = useRef<HTMLSpanElement | null>(null);

  const isHoistingRef = useRef<boolean>(false);
  const hoistTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const [isHoisting, setIsHoisting] = useState<boolean>(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const gorillaEl = gorillaContainerRef.current;
      const vineEl = vineRopeRef.current;
      const whisperEl = whisperLabelRef.current;

      if (!section || !gorillaEl || !vineEl) return;

      // If DarkForestFooterSvg also renders an internal #footer-vine-rope,
      // hide the background duplicate so our perch-aligned vine rope is authoritative.
      const bgDuplicateVine = section.querySelector<SVGElement>(
        ".act6-bg-forest #footer-vine-rope"
      );
      if (bgDuplicateVine) {
        gsap.set(bgDuplicateVine, { autoAlpha: 0 });
      }

      // Initialize leafy vine rope retracted above the top edge
      gsap.set(vineEl, {
        yPercent: -100,
        opacity: 0,
        transformOrigin: "50% 0%",
        force3D: true,
      });

      gsap.set(gorillaEl, {
        y: 0,
        rotation: 0,
        opacity: 1,
        transformOrigin: "50% 18%",
        force3D: true,
      });

      // Configure anatomical pivot origins on rigged gorilla sub-groups
      const head = gorillaEl.querySelector<SVGGElement>("#gorilla-head");
      const torso = gorillaEl.querySelector<SVGGElement>("#gorilla-torso");
      const armSwing =
        gorillaEl.querySelector<SVGGElement>("#gorilla-arm-swing");
      const legs = gorillaEl.querySelector<SVGGElement>("#gorilla-legs");

      if (head) {
        gsap.set(head, { transformOrigin: "50% 80%", rotation: 0 });
      }
      if (torso) {
        gsap.set(torso, { transformOrigin: "50% 85%", y: 0, scaleY: 1 });
      }
      if (armSwing) {
        gsap.set(armSwing, { transformOrigin: "72% 18%", rotation: 0 });
      }
      if (legs) {
        gsap.set(legs, { transformOrigin: "50% 100%", scaleY: 1 });
      }

      // Gentle ambient breeze sway on the footer's foliage layers
      const foliageNodes = gsap.utils.toArray<SVGElement>(
        ".act6-bg-forest [id*='foliage'], .act6-bg-forest [id*='canopy'], .act6-bg-forest [id*='branch'], .act6-bg-forest [id*='leaf'], .act6-bg-forest [data-foliage]",
        section
      );

      const mm = gsap.matchMedia();
      const breezeTweens: gsap.core.Tween[] = [];

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        foliageNodes.forEach((node, idx) => {
          const isLeft = idx % 2 === 0;
          gsap.set(node, {
            transformOrigin: isLeft ? "10% 30%" : "90% 30%",
            rotation: isLeft ? -1.1 : 1.1,
          });

          const tween = gsap.to(node, {
            rotation: isLeft ? 1.3 : -1.3,
            duration: 5.2 + (idx % 4) * 0.65,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            paused: true,
          });

          breezeTweens.push(tween);
        });
      });

      const visibilityTrigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onEnter: () => breezeTweens.forEach((t) => t.resume()),
        onEnterBack: () => breezeTweens.forEach((t) => t.resume()),
        onLeave: () => breezeTweens.forEach((t) => t.pause()),
        onLeaveBack: () => breezeTweens.forEach((t) => t.pause()),
      });

      return () => {
        visibilityTrigger.kill();
        breezeTweens.forEach((t) => t.kill());
        hoistTimelineRef.current?.kill();
        if (whisperEl) {
          gsap.killTweensOf(whisperEl);
        }
      };
    },
    { scope: sectionRef }
  );

  // ---------------------------------------------------------------------------
  // 1. POINTER ENTER / LEAVE — ATTENTIVE HOVER REACTION (WHEN NOT HOISTING)
  // ---------------------------------------------------------------------------
  const handlePointerEnter = () => {
    if (isHoistingRef.current) return;
    const gorillaEl = gorillaContainerRef.current;
    if (!gorillaEl) return;

    const head = gorillaEl.querySelector<SVGGElement>("#gorilla-head");
    const torso = gorillaEl.querySelector<SVGGElement>("#gorilla-torso");
    const armSwing =
      gorillaEl.querySelector<SVGGElement>("#gorilla-arm-swing");

    if (head) {
      gsap.to(head, {
        rotation: 12,
        duration: 0.36,
        ease: "back.out(1.8)",
        overwrite: "auto",
      });
    }

    if (torso) {
      gsap.to(torso, {
        y: -4,
        scaleY: 1.03,
        duration: 0.36,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    if (armSwing) {
      gsap.to(armSwing, {
        rotation: -14,
        duration: 0.36,
        ease: "back.out(1.6)",
        overwrite: "auto",
      });
    }
  };

  const handlePointerLeave = () => {
    if (isHoistingRef.current) return;
    const gorillaEl = gorillaContainerRef.current;
    if (!gorillaEl) return;

    const head = gorillaEl.querySelector<SVGGElement>("#gorilla-head");
    const torso = gorillaEl.querySelector<SVGGElement>("#gorilla-torso");
    const armSwing =
      gorillaEl.querySelector<SVGGElement>("#gorilla-arm-swing");

    if (head) {
      gsap.to(head, {
        rotation: 0,
        duration: 0.38,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    if (torso) {
      gsap.to(torso, {
        y: 0,
        scaleY: 1,
        duration: 0.38,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    if (armSwing) {
      gsap.to(armSwing, {
        rotation: 0,
        duration: 0.38,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  // ---------------------------------------------------------------------------
  // 2. CLICK — 4-PHASE VINE DROP, CANOPY HOIST, PAUSE & RETURN TO PERCH
  // ---------------------------------------------------------------------------
  const handleTriggerHoist = () => {
    if (isHoistingRef.current) return;

    const gorillaEl = gorillaContainerRef.current;
    const vineEl = vineRopeRef.current;
    const whisperEl = whisperLabelRef.current;
    if (!gorillaEl || !vineEl) return;

    isHoistingRef.current = true;
    setIsHoisting(true);

    const head = gorillaEl.querySelector<SVGGElement>("#gorilla-head");
    const torso = gorillaEl.querySelector<SVGGElement>("#gorilla-torso");
    const armSwing =
      gorillaEl.querySelector<SVGGElement>("#gorilla-arm-swing");
    const legs = gorillaEl.querySelector<SVGGElement>("#gorilla-legs");

    gsap.killTweensOf([gorillaEl, vineEl, head, torso, armSwing, legs]);

    if (whisperEl) {
      gsap.to(whisperEl, {
        opacity: 0,
        y: 4,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    const tl = gsap.timeline({
      onComplete: () => {
        isHoistingRef.current = false;
        setIsHoisting(false);
        hoistTimelineRef.current = null;

        if (whisperEl) {
          gsap.to(whisperEl, {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      },
    });

    hoistTimelineRef.current = tl;

    // -------------------------------------------------------------------------
    // PHASE 1 (0s–0.75s — Vine Drops & Gorilla Reaches Up to Grab)
    // -------------------------------------------------------------------------
    tl.fromTo(
      vineEl,
      { yPercent: -100, opacity: 0, rotation: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.75,
        ease: "power3.out",
      },
      0
    );

    if (armSwing) {
      tl.to(
        armSwing,
        {
          rotation: -45,
          duration: 0.55,
          ease: "power2.out",
        },
        0.12
      );
    }

    if (head) {
      tl.to(
        head,
        {
          rotation: -12,
          duration: 0.45,
          ease: "power2.out",
        },
        0.1
      );
    }

    if (torso) {
      tl.to(
        torso,
        {
          y: -2,
          scaleY: 1.02,
          duration: 0.45,
          ease: "power2.out",
        },
        0.15
      );
    }

    // -------------------------------------------------------------------------
    // PHASE 2 (0.75s–1.95s — Ascent into Upper Dark Forest Canopy)
    // -------------------------------------------------------------------------
    tl.to(
      [vineEl, gorillaEl],
      {
        y: -560,
        duration: 1.2,
        ease: "power2.inOut",
      },
      0.75
    );

    // Gentle pendulum sway (±5deg) during ascent
    tl.to(
      gorillaEl,
      {
        keyframes: [
          { rotation: -5, duration: 0.38, ease: "sine.inOut" },
          { rotation: 5, duration: 0.44, ease: "sine.inOut" },
          { rotation: -2.5, duration: 0.24, ease: "sine.inOut" },
          { rotation: 0, duration: 0.14, ease: "sine.out" },
        ],
      },
      0.75
    );

    tl.to(
      vineEl,
      {
        keyframes: [
          { rotation: -2.2, duration: 0.38, ease: "sine.inOut" },
          { rotation: 2.2, duration: 0.44, ease: "sine.inOut" },
          { rotation: 0, duration: 0.38, ease: "sine.out" },
        ],
      },
      0.75
    );

    // Smoothly tuck opacity inside the upper canopy crown at peak height
    tl.to(
      gorillaEl,
      {
        opacity: 0,
        duration: 0.2,
        ease: "power1.in",
      },
      1.75
    );

    // -------------------------------------------------------------------------
    // PHASE 3 (1.95s–4.35s — 2.4s Canopy Pause)
    // -------------------------------------------------------------------------
    tl.to({}, { duration: 2.4 }, 1.95);

    // -------------------------------------------------------------------------
    // PHASE 4 (4.35s–5.65s — Return to Bottom-Left Mossy Root Perch)
    // -------------------------------------------------------------------------
    tl.to(
      gorillaEl,
      {
        opacity: 1,
        duration: 0.22,
        ease: "power1.out",
      },
      4.35
    );

    tl.to(
      [vineEl, gorillaEl],
      {
        y: 0,
        duration: 1.3,
        ease: "power3.out",
      },
      4.35
    );

    // Subtle settling sway on descent
    tl.to(
      gorillaEl,
      {
        keyframes: [
          { rotation: 4, duration: 0.45, ease: "sine.inOut" },
          { rotation: -2.5, duration: 0.45, ease: "sine.inOut" },
          { rotation: 0, duration: 0.4, ease: "power2.out" },
        ],
      },
      4.35
    );

    // Soft leg compression & posture reset on landing (~5.55s)
    if (legs) {
      tl.to(
        legs,
        {
          keyframes: [
            { scaleY: 0.88, duration: 0.12, ease: "power2.out" },
            { scaleY: 1, duration: 0.24, ease: "back.out(2)" },
          ],
        },
        5.55
      );
    }

    if (torso) {
      tl.to(
        torso,
        {
          keyframes: [
            { y: 3, scaleY: 0.97, duration: 0.12, ease: "power2.out" },
            { y: 0, scaleY: 1, duration: 0.24, ease: "power2.out" },
          ],
        },
        5.55
      );
    }

    if (armSwing) {
      tl.to(
        armSwing,
        {
          rotation: 0,
          duration: 0.35,
          ease: "power2.out",
        },
        5.52
      );
    }

    if (head) {
      tl.to(
        head,
        {
          rotation: 0,
          duration: 0.35,
          ease: "power2.out",
        },
        5.52
      );
    }

    // Retract leafy vine rope back up into the canopy after releasing grip
    tl.to(
      vineEl,
      {
        yPercent: -100,
        opacity: 0,
        duration: 0.55,
        ease: "power2.inOut",
      },
      5.62
    );
  };

  return (
    <footer
      ref={sectionRef}
      id="act-6-interactive-footer"
      aria-label="Susa Ventures — Dark Forest Floor & Colophon"
      className="relative flex min-h-[82vh] w-full flex-col justify-between overflow-hidden bg-[#060D09] text-[#EAEFE9] select-none"
    >
      {/* =====================================================================
          LAYER 1: DARK FOREST FLOOR BACKDROP SVG
      ===================================================================== */}
      <div
        aria-hidden="true"
        className="act6-bg-forest pointer-events-none absolute inset-0 z-0"
      >
        <DarkForestFooterSvg className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      </div>

      {/* Subtle Top Vignette Blending from Act V */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#060D09] to-transparent"
      />

      {/* =====================================================================
          LAYER 2: SYNCED LEAFY VINE ROPE OVERLAY (#footer-vine-rope)
          Aligned directly above #footer-gorilla's raised swing hand.
      ===================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-[13%] left-[8%] md:left-[13.5%] z-20 w-28 md:w-36 overflow-visible"
      >
        <svg
          ref={vineRopeRef}
          id="footer-vine-rope"
          viewBox="0 0 120 620"
          preserveAspectRatio="xMidYMax slice"
          className="h-[calc(100%-4.4rem)] md:h-[calc(100%-5.6rem)] w-full overflow-visible opacity-0 will-change-transform"
        >
          {/* Main Braided Forest Vine Stem descending along x=32 (aligned to raised hand) */}
          <path
            d="M34 -40 C30 65, 38 165, 32 275 C27 380, 36 485, 31 592"
            fill="none"
            stroke="#163022"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M31 -40 C36 72, 28 175, 34 282 C38 388, 29 490, 32 592"
            fill="none"
            stroke="#214633"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Tendrils & Alternating Botanical Vine Leaves */}
          <g fill="#142C20" stroke="#244B37" strokeWidth="0.8">
            <path d="M32 76 C16 68, 6 54, 4 40 C16 44, 26 56, 32 76 Z" />
            <path d="M33 132 C50 122, 62 108, 65 94 C52 98, 40 112, 33 132 Z" />
            <path d="M31 198 C14 190, 4 176, 2 162 C15 166, 25 178, 31 198 Z" />
            <path d="M34 258 C51 248, 62 234, 65 220 C52 224, 41 238, 34 258 Z" />
            <path d="M31 324 C15 316, 5 302, 3 288 C15 292, 25 304, 31 324 Z" />
            <path d="M33 386 C49 376, 60 362, 63 348 C50 352, 39 366, 33 386 Z" />
            <path d="M31 452 C15 444, 5 430, 3 416 C15 420, 25 432, 31 452 Z" />
            <path d="M32 512 C48 502, 58 488, 61 474 C49 478, 38 492, 32 512 Z" />
          </g>

          {/* Grip Knot & Hanging Leaf Tassel at Bottom Tip */}
          <ellipse
            cx="31.5"
            cy="594"
            rx="5.5"
            ry="4"
            fill="#1A3728"
            stroke="#2B5740"
            strokeWidth="1"
          />
          <path
            d="M31 598 C25 606, 22 614, 24 620 C29 615, 32 607, 31 598 Z"
            fill="#163022"
          />
          <path
            d="M32 598 C38 605, 42 612, 41 618 C36 614, 33 606, 32 598 Z"
            fill="#1D3E2D"
          />
        </svg>
      </div>

      {/* =====================================================================
          LAYER 3: INTERACTIVE GORILLA ON BOTTOM-LEFT MOSSY ROOT PERCH
      ===================================================================== */}
      <div className="absolute bottom-[13%] left-[8%] md:left-[13.5%] z-20 flex flex-col items-center">
        <div
          ref={gorillaContainerRef}
          id="footer-gorilla"
          role="button"
          tabIndex={0}
          aria-label="Interactive forest gorilla — click to ascend into the canopy"
          aria-disabled={isHoisting}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onClick={handleTriggerHoist}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleTriggerHoist();
            }
          }}
          className="w-28 md:w-36 cursor-pointer text-[#13291E] transition-colors duration-300 hover:text-[#1A3728] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059] will-change-transform"
        >
          <RiggedGorillaSvg className="h-auto w-full" />
        </div>

        <span
          ref={whisperLabelRef}
          className="mt-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#8CA394]/60 pointer-events-none"
        >
          Click to ascend
        </span>
      </div>

      {/* Top Spacer preserving open nocturnal canopy clearing */}
      <div aria-hidden="true" className="relative z-10 flex-1" />

      {/* =====================================================================
          LAYER 4: CLEAN FOOTER BOTTOM BAR (1PX SAGE HAIRLINE COLOPHON)
      ===================================================================== */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 pb-8 pt-6 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[rgba(184,212,190,0.12)] pt-6 md:flex-row md:items-center">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3">
            <span className="font-serif text-lg tracking-[0.04em] text-[#EAEFE9]">
              Susa Ventures
            </span>
            <span
              aria-hidden="true"
              className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8CA394]/60"
            >
              · EST. 2013
            </span>
          </div>

          {/* Partner & Substack Links */}
          <nav
            aria-label="Footer Partnership & Writing Links"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] tracking-[0.12em] text-[#8CA394]"
          >
            {FOOTER_PARTNER_LINKS.map((partner) => (
              <a
                key={partner.label}
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors duration-300 hover:text-[#EAEFE9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
              >
                {partner.label}
              </a>
            ))}

            <span
              aria-hidden="true"
              className="hidden sm:inline text-[#8CA394]/30"
            >
              /
            </span>

            <a
              href="https://susaventures.substack.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#C5A059] transition-colors duration-300 hover:text-[#EAEFE9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              <span>Substack</span>
              <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}