"use client";

import React from "react";
import { SusaOriginalMark } from "@/components/svg/RiggedGorillaSvg";

interface NavItem {
  label: string;
  href: string;
  targetIds?: string[];
  external?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Thesis",
    href: "#thesis",
    targetIds: ["thesis", "act-1-2-canopy-stage"],
  },
  {
    label: "Partners",
    href: "#partners",
    targetIds: ["partners", "act-4-eruption-cards"],
  },
  {
    label: "Portfolio",
    href: "#portfolio",
    targetIds: ["portfolio", "act-5-portfolio-substack"],
  },
  {
    label: "Substack ↗",
    href: "https://susaventures.substack.com/",
    external: true,
  },
];

export function MinimalHeader() {
  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) => {
    if (item.external || !item.targetIds) return;

    for (const id of item.targetIds) {
      const targetEl = document.getElementById(id);
      if (targetEl) {
        e.preventDefault();
        // For the pinned thesis phase inside Act I–II, scroll near the thesis reveal
        if (id === "act-1-2-canopy-stage") {
          const rect = targetEl.getBoundingClientRect();
          const scrollTop = window.scrollY + rect.top;
          const scrollableSpan = Math.max(0, targetEl.offsetHeight - window.innerHeight);
          window.scrollTo({
            top: scrollTop + scrollableSpan * 0.78,
            behavior: "smooth",
          });
        } else {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }
    }
  };

  return (
    <>
      {/* Subtle 44px optical backdrop blur layer decoupled so mix-blend-difference never isolates */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[39] h-11 backdrop-blur-[2px]"
      />

      <header
        aria-label="Primary Navigation"
        className="fixed inset-x-0 top-0 z-40 flex h-11 items-center justify-between border-b border-current/10 px-6 text-[#EAEFE9] mix-blend-difference select-none md:px-10"
      >
        {/* Left: Original Susa Silverback Mark + Wordmark */}
        <a
          href="#top"
          onClick={handleBrandClick}
          aria-label="Susa Ventures — Back to top"
          className="group inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          <SusaOriginalMark className="h-5 w-5 shrink-0 transition-transform duration-500 ease-out group-hover:scale-105" />
          <span className="font-serif text-xs font-normal tracking-[0.24em] uppercase">
            SUSA VENTURES
          </span>
        </a>

        {/* Right: Quiet Editorial Navigation */}
        <nav
          aria-label="Section & Substack Links"
          className="flex items-center gap-4 sm:gap-6 md:gap-8 font-mono text-[11px] tracking-[0.16em] uppercase"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              onClick={(e) => handleAnchorClick(e, item)}
              className={`relative py-1 transition-opacity duration-300 hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${
                item.external ? "inline-flex items-center" : "hidden sm:inline-block"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>
    </>
  );
}