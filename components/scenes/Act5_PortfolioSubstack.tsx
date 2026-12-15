"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface SeedCompany {
  id: string;
  name: string;
  meta: string;
  seedNote: string;
}

const SEED_COMPANIES: SeedCompany[] = [
  {
    id: "robinhood",
    name: "Robinhood",
    meta: "Fintech · Seed 2013",
    seedNote: "Commission-free access to public markets.",
  },
  {
    id: "flexport",
    name: "Flexport",
    meta: "Supply Chain · Seed 2014",
    seedNote: "Global freight and trade operating system.",
  },
  {
    id: "stord",
    name: "Stord",
    meta: "Logistics · Seed 2018",
    seedNote: "Cloud warehousing and omnichannel fulfillment.",
  },
  {
    id: "human-interest",
    name: "Human Interest",
    meta: "Benefits · Seed 2015",
    seedNote: "Automated 401(k) infrastructure for SMBs.",
  },
  {
    id: "together-ai",
    name: "Together AI",
    meta: "AI Infra · Seed 2023",
    seedNote: "Open-source generative AI compute cloud.",
  },
  {
    id: "casetext",
    name: "Casetext",
    meta: "Legal AI · Seed 2013",
    seedNote: "AI legal research, acquired by Thomson Reuters.",
  },
];

function BotanicalFoliageEdge({ side }: { side: "left" | "right" }) {
  const isRight = side === "right";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 ${
        isRight ? "right-0" : "left-0"
      } z-0 w-36 sm:w-52 md:w-72 lg:w-88 overflow-hidden opacity-85`}
    >
      <svg
        viewBox="0 0 320 960"
        fill="none"
        preserveAspectRatio={isRight ? "xMaxYMid slice" : "xMinYMid slice"}
        className={`h-full w-full ${isRight ? "-scale-x-100" : ""}`}
      >
        {/* Back Canopy Layer (#0B1911) */}
        <g className="act5-breeze-back">
          {/* Upper Sweeping Bough */}
          <path
            d="M-18 115 C52 132, 118 178, 174 246"
            stroke="#0B1911"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M54 136 C88 118, 128 112, 168 122"
            stroke="#0B1911"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M-12 118 C48 82, 92 48, 126 18 C110 66, 74 102, -12 118 Z"
            fill="#0B1911"
          />
          <path
            d="M42 132 C86 102, 134 92, 176 102 C142 132, 96 144, 42 132 Z"
            fill="#0B1911"
          />
          <path
            d="M84 156 C132 146, 176 158, 212 184 C168 192, 124 182, 84 156 Z"
            fill="#0B1911"
          />
          <path
            d="M118 188 C158 194, 192 218, 214 252 C176 244, 142 222, 118 188 Z"
            fill="#0B1911"
          />
          <path
            d="M24 128 C58 164, 78 206, 86 248 C54 216, 34 174, 24 128 Z"
            fill="#0B1911"
          />

          {/* Mid-Lower Hanging Frond */}
          <path
            d="M-20 520 C46 534, 108 574, 158 638"
            stroke="#0B1911"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M28 532 C74 504, 122 496, 164 508 C128 536, 82 546, 28 532 Z"
            fill="#0B1911"
          />
          <path
            d="M72 554 C118 544, 162 558, 194 584 C152 590, 110 580, 72 554 Z"
            fill="#0B1911"
          />
          <path
            d="M104 584 C142 592, 174 618, 192 652 C156 642, 124 618, 104 584 Z"
            fill="#0B1911"
          />
          <path
            d="M14 530 C46 568, 64 612, 68 656 C38 622, 20 578, 14 530 Z"
            fill="#0B1911"
          />
        </g>

        {/* Forefront Layered Botanical Branches & Leaves (#10241A) */}
        <g className="act5-breeze-front">
          {/* Upper-Mid Arching Branch */}
          <path
            d="M-16 268 C44 278, 98 312, 142 368"
            stroke="#10241A"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M36 280 C72 256, 114 248, 152 258 C120 284, 80 294, 36 280 Z"
            fill="#10241A"
          />
          <path
            d="M74 300 C114 292, 152 304, 182 328 C144 334, 106 324, 74 300 Z"
            fill="#10241A"
          />
          <path
            d="M102 326 C136 334, 164 356, 180 386 C148 378, 120 356, 102 326 Z"
            fill="#10241A"
          />
          <path
            d="M18 276 C48 310, 64 348, 68 388 C40 358, 24 318, 18 276 Z"
            fill="#10241A"
          />

          {/* Lower Forest Edge Branch */}
          <path
            d="M-18 710 C42 722, 96 758, 138 818"
            stroke="#10241A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M32 722 C70 696, 112 688, 150 698 C118 724, 78 734, 32 722 Z"
            fill="#10241A"
          />
          <path
            d="M70 744 C112 736, 150 748, 178 772 C140 778, 102 768, 70 744 Z"
            fill="#10241A"
          />
          <path
            d="M98 772 C132 780, 160 804, 174 834 C142 824, 116 802, 98 772 Z"
            fill="#10241A"
          />
          <path
            d="M12 720 C44 756, 60 798, 62 840 C34 808, 18 766, 12 720 Z"
            fill="#10241A"
          />
        </g>
      </svg>
    </div>
  );
}

export function Act5_PortfolioSubstack() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nameRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const leafRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const noteRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const backBranches = gsap.utils.toArray<SVGGElement>(
        ".act5-breeze-back",
        section
      );
      const frontBranches = gsap.utils.toArray<SVGGElement>(
        ".act5-breeze-front",
        section
      );
      const headerItems = gsap.utils.toArray<HTMLElement>(
        ".act5-header-reveal",
        section
      );
      const rows = rowRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const footerItem = section.querySelector<HTMLElement>(
        ".act5-substack-link"
      );

      // Initialize leaf markers and inline seed notes to resting hidden state
      leafRefs.current.forEach((leaf) => {
        if (leaf) {
          gsap.set(leaf, { opacity: 0, scale: 0.65, x: -4 });
        }
      });

      noteRefs.current.forEach((note) => {
        if (note) {
          gsap.set(note, { opacity: 0, x: 8 });
        }
      });

      const mm = gsap.matchMedia();
      const breezeTweens: gsap.core.Tween[] = [];

      // 1. Slow Ambient Botanical Breeze Loop (paused when offscreen)
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        backBranches.forEach((branch, idx) => {
          gsap.set(branch, {
            transformOrigin: "0% 35%",
            rotation: idx % 2 === 0 ? -1.4 : 1.4,
          });
          breezeTweens.push(
            gsap.to(branch, {
              rotation: idx % 2 === 0 ? 1.6 : -1.6,
              duration: 5.8 + idx * 0.7,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              paused: true,
            })
          );
        });

        frontBranches.forEach((branch, idx) => {
          gsap.set(branch, {
            transformOrigin: "0% 45%",
            rotation: idx % 2 === 0 ? 1.8 : -1.8,
          });
          breezeTweens.push(
            gsap.to(branch, {
              rotation: idx % 2 === 0 ? -2.0 : 2.0,
              duration: 4.9 + idx * 0.6,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              paused: true,
            })
          );
        });

        // 2. Quiet Editorial Entrance on Scroll
        if (headerItems.length > 0) {
          gsap.from(headerItems, {
            y: 20,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              once: true,
            },
          });
        }

        if (rows.length > 0) {
          gsap.from(rows, {
            y: 18,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: ".act5-clearing-list",
              start: "top 82%",
              once: true,
            },
          });
        }

        if (footerItem) {
          gsap.from(footerItem, {
            y: 16,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: footerItem,
              start: "top 90%",
              once: true,
            },
          });
        }
      });

      // Pause/resume botanical breeze loops strictly when section enters/leaves viewport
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
      };
    },
    { scope: sectionRef }
  );

  // Unique Forest Hover / Focus Choreography
  const handleActivateRow = (hoveredIdx: number) => {
    setActiveIndex(hoveredIdx);

    SEED_COMPANIES.forEach((_, idx) => {
      const rowEl = rowRefs.current[idx];
      const nameEl = nameRefs.current[idx];
      const leafEl = leafRefs.current[idx];
      const noteEl = noteRefs.current[idx];
      const isHovered = idx === hoveredIdx;

      if (rowEl) {
        gsap.to(rowEl, {
          opacity: isHovered ? 1 : 0.3,
          duration: 0.38,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      if (nameEl) {
        gsap.to(nameEl, {
          x: isHovered ? 12 : 0,
          duration: 0.42,
          ease: "power3.out",
          overwrite: "auto",
        });
      }

      if (leafEl) {
        gsap.to(leafEl, {
          opacity: isHovered ? 1 : 0,
          scale: isHovered ? 1 : 0.65,
          x: isHovered ? 0 : -4,
          duration: 0.36,
          ease: "power3.out",
          overwrite: "auto",
        });
      }

      if (noteEl) {
        gsap.to(noteEl, {
          opacity: isHovered ? 1 : 0,
          x: isHovered ? 0 : 8,
          duration: 0.38,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    });
  };

  const handleDeactivateAll = () => {
    setActiveIndex(null);

    SEED_COMPANIES.forEach((_, idx) => {
      const rowEl = rowRefs.current[idx];
      const nameEl = nameRefs.current[idx];
      const leafEl = leafRefs.current[idx];
      const noteEl = noteRefs.current[idx];

      if (rowEl) {
        gsap.to(rowEl, {
          opacity: 1,
          duration: 0.42,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      if (nameEl) {
        gsap.to(nameEl, {
          x: 0,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
      }

      if (leafEl) {
        gsap.to(leafEl, {
          opacity: 0,
          scale: 0.65,
          x: -4,
          duration: 0.3,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      if (noteEl) {
        gsap.to(noteEl, {
          opacity: 0,
          x: 8,
          duration: 0.3,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    });
  };

  return (
    <section
      ref={sectionRef}
      id="act-5-portfolio-substack"
      aria-label="Susa Ventures — Day-Zero Portfolio"
      className="relative w-full overflow-hidden text-[#EAEFE9]"
      style={{
        background:
          "linear-gradient(180deg, #18221F 0%, #0E1713 42%, #060D09 100%)",
      }}
    >
      {/* Left & Right Delicate Botanical Viewport Framing */}
      <BotanicalFoliageEdge side="left" />
      <BotanicalFoliageEdge side="right" />

      {/* Central Nocturnal Forest Clearing */}
      <div className="relative z-10 mx-auto max-w-4xl px-6 py-32">
        {/* Quiet Editorial Header */}
        <header className="mb-14 sm:mb-16">
          <p className="act5-header-reveal font-mono text-[11px] tracking-[0.26em] uppercase text-[#C5A059]">
            DAY-ZERO PORTFOLIO
          </p>

          <h2 className="act5-header-reveal mt-3.5 font-serif text-3xl sm:text-4xl md:text-[44px] leading-[1.15] font-normal tracking-[0.01em] text-[#EAEFE9]">
            Enduring companies, backed from the beginning
          </h2>
        </header>

        {/* Minimal Interactive Forest-Clearing List */}
        <div
          role="list"
          onMouseLeave={handleDeactivateAll}
          className="act5-clearing-list border-t border-[rgba(184,212,190,0.1)]"
        >
          {SEED_COMPANIES.map((company, idx) => {
            const isActive = activeIndex === idx;

            return (
              <div
                key={company.id}
                role="listitem"
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                tabIndex={0}
                onMouseEnter={() => handleActivateRow(idx)}
                onFocus={() => handleActivateRow(idx)}
                onBlur={handleDeactivateAll}
                onClick={() =>
                  isActive ? handleDeactivateAll() : handleActivateRow(idx)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (isActive) {
                      handleDeactivateAll();
                    } else {
                      handleActivateRow(idx);
                    }
                  }
                }}
                className="group relative cursor-pointer border-b border-[rgba(184,212,190,0.1)] py-5 sm:py-6 outline-none focus-visible:ring-1 focus-visible:ring-[#C5A059]/60"
              >
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  {/* Left: Botanical Leaf Mark + Sliding Company Name + Inline Seed Note */}
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <div className="relative inline-flex items-center">
                      {/* Small Botanical Leaf Mark Illuminated in #C5A059 */}
                      <span
                        ref={(el) => {
                          leafRefs.current[idx] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 inline-flex items-center text-[#C5A059] opacity-0"
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 14 14"
                          fill="none"
                        >
                          <path
                            d="M1.5 12.2C2.4 6.5 6.8 2.3 12.5 1.5C11.7 7.2 7.5 11.6 1.5 12.2Z"
                            fill="#C5A059"
                            fillOpacity="0.22"
                            stroke="#C5A059"
                            strokeWidth="1.1"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M2.2 11.8L9.6 4.4"
                            stroke="#C5A059"
                            strokeWidth="0.9"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>

                      <span
                        ref={(el) => {
                          nameRefs.current[idx] = el;
                        }}
                        className="inline-block font-serif text-2xl sm:text-[28px] leading-snug font-normal text-[#EAEFE9] will-change-transform"
                      >
                        {company.name}
                      </span>
                    </div>

                    {/* Concise One-Line Seed Note Revealed Smoothly Inline */}
                    <span
                      ref={(el) => {
                        noteRefs.current[idx] = el;
                      }}
                      aria-hidden={!isActive}
                      className="inline-block pl-3 font-sans text-xs sm:text-sm leading-relaxed text-[#8CA394] opacity-0 will-change-[transform,opacity]"
                    >
                      {company.seedNote}
                    </span>
                  </div>

                  {/* Right: Quiet Sector · Seed Year Metadata */}
                  <span className="shrink-0 font-mono text-[11px] tracking-[0.14em] uppercase text-[#8CA394]/80 transition-colors duration-300 group-hover:text-[#C5A059]">
                    {company.meta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Single Understated Substack Editorial Link */}
        <div className="act5-substack-link mt-16 sm:mt-20">
          <a
            href="https://susaventures.substack.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 font-serif text-lg sm:text-xl italic text-[#8CA394] transition-colors duration-300 hover:text-[#EAEFE9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
          >
            <span className="border-b border-transparent pb-0.5 transition-colors duration-300 group-hover:border-[#C5A059]/70">
              Explore essays &amp; founder notes on Substack
            </span>
            <span
              aria-hidden="true"
              className="not-italic font-mono text-sm text-[#C5A059] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}