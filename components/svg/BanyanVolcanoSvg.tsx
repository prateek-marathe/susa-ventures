import React from "react";

interface BanyanVolcanoSvgProps {
  className?: string;
}

interface BanyanLeafSpec {
  x: number;
  y: number;
  scale: number;
  angle: number;
  fill: "#18221F" | "#263530";
}

function fmt(n: number): string {
  return n.toFixed(1);
}

/**
 * Generates an ovate-elliptic Ficus benghalensis (Banyan) leaf path
 * anchored at its petiole stem (x, y) and rotated by angle degrees.
 */
function buildBanyanLeafPath(spec: BanyanLeafSpec): string {
  const { x, y, scale, angle } = spec;
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const pt = (lx: number, ly: number): string => {
    const sx = lx * scale;
    const sy = ly * scale;
    const rx = x + sx * cos - sy * sin;
    const ry = y + sx * sin + sy * cos;
    return `${fmt(rx)} ${fmt(ry)}`;
  };

  return (
    // Short woody petiole into rounded lamina base
    `M ${pt(0, -1.5)} ` +
    `L ${pt(8, -1.5)} ` +
    // Upper broad ovate margin tapering to acute drip tip
    `C ${pt(14, -18)}, ${pt(42, -24)}, ${pt(68, -12)} ` +
    `C ${pt(80, -6)}, ${pt(88, -1.5)}, ${pt(96, 0)} ` +
    // Lower broad ovate margin returning to petiole
    `C ${pt(88, 1.5)}, ${pt(80, 6)}, ${pt(68, 12)} ` +
    `C ${pt(42, 24)}, ${pt(14, 18)}, ${pt(8, 1.5)} ` +
    `L ${pt(0, 1.5)} Z`
  );
}

/**
 * Generates a delicate central midrib vein for larger foreground banyan leaves.
 */
function buildBanyanMidribPath(spec: BanyanLeafSpec): string {
  const { x, y, scale, angle } = spec;
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const pt = (lx: number, ly: number): string => {
    const sx = lx * scale;
    const sy = ly * scale;
    const rx = x + sx * cos - sy * sin;
    const ry = y + sx * sin + sy * cos;
    return `${fmt(rx)} ${fmt(ry)}`;
  };

  return `M ${pt(6, 0)} Q ${pt(44, -1.2)}, ${pt(84, 0)}`;
}

const BANYAN_LEAVES: BanyanLeafSpec[] = [
  // Upper-left crown cluster near (-40, 0) -> (150, 110)
  { x: 42, y: 24, scale: 0.92, angle: -24, fill: "#263530" },
  { x: 56, y: 32, scale: 1.05, angle: 12, fill: "#18221F" },
  { x: 48, y: 38, scale: 0.85, angle: 48, fill: "#263530" },
  { x: 118, y: 58, scale: 0.95, angle: -32, fill: "#18221F" },
  { x: 128, y: 66, scale: 1.1, angle: 6, fill: "#263530" },
  { x: 122, y: 74, scale: 0.88, angle: 44, fill: "#18221F" },

  // Hanging cluster off first aerial root loop (x ~ 145, y ~ 230)
  { x: 138, y: 218, scale: 0.86, angle: 115, fill: "#263530" },
  { x: 146, y: 226, scale: 1.0, angle: 78, fill: "#18221F" },
  { x: 152, y: 220, scale: 0.82, angle: 36, fill: "#263530" },
  { x: 144, y: 234, scale: 0.74, angle: 145, fill: "#18221F" },

  // Mid-upper bough cluster (x ~ 245, y ~ 162)
  { x: 236, y: 156, scale: 0.96, angle: -38, fill: "#263530" },
  { x: 248, y: 162, scale: 1.12, angle: -6, fill: "#18221F" },
  { x: 254, y: 170, scale: 0.9, angle: 34, fill: "#263530" },

  // Hanging aerial tendril cluster (x ~ 292, y ~ 302)
  { x: 286, y: 294, scale: 0.84, angle: 118, fill: "#18221F" },
  { x: 294, y: 300, scale: 0.98, angle: 82, fill: "#263530" },
  { x: 300, y: 295, scale: 0.8, angle: 44, fill: "#18221F" },

  // Central bough cluster (x ~ 395, y ~ 242)
  { x: 386, y: 236, scale: 0.94, angle: -28, fill: "#18221F" },
  { x: 398, y: 242, scale: 1.08, angle: 8, fill: "#263530" },
  { x: 392, y: 250, scale: 0.88, angle: 46, fill: "#18221F" },

  // Lower-mid hanging rootlet cluster (x ~ 468, y ~ 355)
  { x: 462, y: 348, scale: 0.82, angle: 112, fill: "#263530" },
  { x: 470, y: 354, scale: 0.95, angle: 74, fill: "#18221F" },
  { x: 476, y: 349, scale: 0.78, angle: 35, fill: "#263530" },

  // Distal bough & terminal cluster approaching (680, 380)
  { x: 548, y: 316, scale: 0.9, angle: -22, fill: "#263530" },
  { x: 558, y: 322, scale: 1.02, angle: 14, fill: "#18221F" },
  { x: 552, y: 328, scale: 0.82, angle: 52, fill: "#263530" },

  { x: 634, y: 356, scale: 0.84, angle: -18, fill: "#18221F" },
  { x: 644, y: 362, scale: 0.94, angle: 16, fill: "#263530" },
  { x: 638, y: 368, scale: 0.76, angle: 54, fill: "#18221F" },
  { x: 672, y: 376, scale: 0.72, angle: 28, fill: "#263530" },
];

export function BanyanVolcanoSvg({ className }: BanyanVolcanoSvgProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        {/* Warm incandescent glow for magma veins during eruption */}
        <filter id="volcano-magma-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Subtle crater throat radiant gradient */}
        <linearGradient id="crater-magma-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C5A059" stopOpacity="1" />
          <stop offset="55%" stopColor="#D96B27" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#D96B27" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* =====================================================================
          1. TOP-LEFT CURVED BANYAN ROOT (#banyan-root-group)
          Sweeps from top-left (-40, 0) downward toward center-left (680, 380)
      ===================================================================== */}
      <g id="banyan-root-group">
        {/* Background secondary twisted aerial roots (#263530) */}
        <g fill="#263530">
          {/* Upper intertwined prop root arching under the main limb */}
          <path d="M -40 42 C 55 110, 118 192, 152 232 C 185 268, 224 228, 252 195 C 232 238, 192 288, 144 248 C 102 212, 42 135, -40 68 Z" />

          {/* Secondary braided banyan cable sweeping along mid-span */}
          <path d="M 168 148 C 242 204, 336 258, 445 304 C 525 338, 602 362, 676 382 C 596 368, 514 348, 432 315 C 324 272, 232 218, 156 164 Z" />

          {/* Vertical hanging aerial root tendrils */}
          <path d="M 88 126 C 92 178, 84 228, 76 276 C 82 228, 86 178, 82 126 Z" />
          <path d="M 294 218 C 300 256, 296 286, 291 312 C 292 286, 294 256, 288 218 Z" />
          <path d="M 468 308 C 473 332, 471 348, 468 364 C 468 348, 469 332, 464 308 Z" />
          <path d="M 588 348 C 592 366, 590 380, 587 394 C 588 380, 588 366, 584 348 Z" />
        </g>

        {/* Primary Gnarled Banyan Bough & Braided Swinging Root (#18221F) */}
        <g fill="#18221F">
          {/* Main sweeping banyan branch anchored at (-40, 0) tapering to (680, 380) */}
          <path d="M -40 -24 C 78 36, 192 128, 338 208 C 472 282, 586 334, 680 380 C 642 372, 584 352, 514 324 C 378 270, 236 196, 112 118 C 54 82, 4 54, -40 34 Z" />

          {/* Twisted foreground aerial root strand wrapping around the main limb */}
          <path d="M 18 58 C 94 114, 156 172, 224 196 C 288 218, 344 198, 412 242 C 478 284, 542 328, 636 364 C 542 338, 472 298, 404 256 C 338 214, 282 232, 216 208 C 148 184, 86 128, 8 72 Z" />

          {/* Lower grasping aerial vine following the underside of the bough */}
          <path d="M 52 84 C 146 168, 254 242, 388 292 C 492 330, 588 358, 672 379 C 584 364, 486 338, 380 300 C 246 250, 138 176, 42 94 Z" />

          {/* Buttress root flare at top-left origin (-40, 0) */}
          <path d="M -40 -36 L 44 -14 C 18 12, 6 38, 16 74 L -40 82 Z" />
        </g>

        {/* Organic Bark Striations & Contoured Wood Grain Lines */}
        <g
          fill="none"
          stroke="#263530"
          strokeLinecap="round"
          opacity="0.85"
        >
          <path
            d="M -28 -4 C 72 48, 178 134, 316 210 C 434 276, 542 324, 646 368"
            strokeWidth="2.2"
          />
          <path
            d="M -32 14 C 64 68, 168 152, 302 224 C 412 284, 512 328, 612 364"
            strokeWidth="1.6"
          />
          <path
            d="M 118 112 C 194 164, 278 214, 376 258"
            strokeWidth="1.4"
          />
          <path
            d="M 244 176 C 336 226, 434 274, 538 318"
            strokeWidth="1.5"
          />
          <path
            d="M 14 48 C 82 104, 144 162, 212 188"
            strokeWidth="1.3"
          />
        </g>

        {/* Deep shadow bark crevices (#0E1513) */}
        <g
          fill="none"
          stroke="#0E1513"
          strokeLinecap="round"
          opacity="0.7"
        >
          <path
            d="M -18 6 C 84 62, 194 148, 334 222"
            strokeWidth="1.4"
          />
          <path
            d="M 272 198 C 384 256, 496 306, 618 356"
            strokeWidth="1.3"
          />
        </g>

        {/* Clusters of Hanging Banyan Leaves in #18221F and #263530 */}
        <g id="banyan-leaf-clusters">
          {BANYAN_LEAVES.map((leaf, idx) => (
            <g key={`banyan-leaf-${idx}`}>
              <path d={buildBanyanLeafPath(leaf)} fill={leaf.fill} />
              {leaf.scale >= 0.9 && (
                <path
                  d={buildBanyanMidribPath(leaf)}
                  fill="none"
                  stroke={leaf.fill === "#18221F" ? "#2F413B" : "#18221F"}
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.75"
                />
              )}
            </g>
          ))}
        </g>
      </g>

      {/* =====================================================================
          2. INVISIBLE SWING TRAJECTORY (#banyan-swing-path)
          Smooth cubic bezier tracing the underside of the banyan root down
          to the volcano summit at (720, 435) for GSAP MotionPathPlugin.
      ===================================================================== */}
      <path
        id="banyan-swing-path"
        fill="none"
        stroke="none"
        d="M 105 118 C 260 255, 470 325, 720 395"
      />

      {/* =====================================================================
          3. CENTRAL VOLCANO STRUCTURE (#volcano-structure)
          Anchored at bottom center (x=720, crater rim y=510, base x=280..1160, y=900)
      ===================================================================== */}
      <g id="volcano-structure">
        {/* Primary Volcanic Mass Silhouette (#18221F) */}
        <path
          fill="#18221F"
          d={
            "M 280 904 " +
            // Left lower talus apron & rocky shoulder
            "C 345 858, 405 812, 452 764 " +
            "C 476 740, 494 736, 514 716 " +
            // Upper-left steep stratovolcano cone slope to summit rim (y=510)
            "C 568 656, 626 582, 670 510 " +
            // Sculpted asymmetric crater rim at y=510
            "C 684 507, 696 518, 720 514 " +
            "C 744 510, 756 518, 770 510 " +
            // Upper-right steep cone slope with craggy outcrop
            "C 816 584, 874 652, 932 712 " +
            "C 954 734, 976 732, 1002 758 " +
            // Right sweeping volcanic apron down to x=1160, y=904
            "C 1054 810, 1108 858, 1160 904 Z"
          }
        />

        {/* Stratified Volcanic Rock Ridges & Escarpment Facets (#24322D) */}
        <g fill="#24322D">
          {/* Central-left summit buttress ridge */}
          <path d="M 678 514 C 642 586, 594 664, 526 742 C 474 802, 412 854, 342 904 L 448 904 C 506 842, 562 774, 608 696 C 642 638, 668 576, 692 518 Z" />

          {/* Central axial spine & caldera front lip */}
          <path d="M 702 518 C 692 598, 676 686, 648 776 C 632 824, 614 866, 594 904 L 686 904 C 698 852, 708 792, 716 724 C 722 658, 724 588, 724 517 Z" />

          {/* Right upper flank stratified lava-flow terrace */}
          <path d="M 748 517 C 776 586, 814 660, 864 734 C 906 796, 956 854, 1014 904 L 1112 904 C 1044 846, 982 782, 924 714 C 864 644, 812 576, 766 513 Z" />

          {/* Lower-mid stratified basalt shelf (left) */}
          <path d="M 488 746 C 538 728, 588 722, 636 732 C 594 756, 546 774, 492 786 Z" />

          {/* Lower-mid stratified basalt shelf (right) */}
          <path d="M 764 668 C 814 654, 862 656, 906 672 C 858 688, 812 696, 762 698 Z" />

          {/* Foreground right rocky outcrop */}
          <path d="M 786 782 C 838 764, 894 768, 948 794 C 912 832, 874 868, 832 904 L 748 904 C 762 862, 774 822, 786 782 Z" />
        </g>

        {/* Fine Engraved Geological Contour Hatches & Ridge Catchlights */}
        <g
          fill="none"
          stroke="#2E3F39"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.65"
        >
          <path d="M 676 516 C 636 592, 582 674, 512 752" />
          <path d="M 702 520 C 692 604, 674 696, 644 788" />
          <path d="M 748 519 C 780 594, 822 672, 876 748" />
          <path d="M 766 514 C 818 584, 876 658, 942 732" />
          <path d="M 454 766 C 414 812, 368 858, 314 900" />
        </g>

        {/* Dark Volcanic Gullies & Crevice Shadows (#0F1614) */}
        <g
          fill="none"
          stroke="#0F1614"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        >
          <path d="M 692 518 C 674 606, 642 702, 594 804" />
          <path d="M 734 516 C 748 612, 772 714, 808 824" />
          <path d="M 642 612 C 592 686, 534 762, 466 842" />
        </g>

        {/* ===================================================================
            INNER GLOWING MAGMA FISSURES (#volcano-lava-veins)
            Hidden at opacity="0" until GSAP eruption trigger illuminates veins
        =================================================================== */}
        <g
          id="volcano-lava-veins"
          opacity="0"
          filter="url(#volcano-magma-glow)"
        >
          {/* Glowing Crater Rim Magma Throat */}
          <path
            d="M 674 511 C 690 518, 704 521, 720 518 C 736 515, 750 520, 766 511 C 752 526, 736 530, 720 527 C 704 524, 688 527, 674 511 Z"
            fill="url(#crater-magma-grad)"
          />

          {/* Outer Magma Fissure Channels (#D96B27) */}
          <g
            fill="none"
            stroke="#D96B27"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Primary central magma vein */}
            <path
              d="M 718 518 C 714 556, 724 592, 712 634 C 700 674, 716 718, 702 764 C 694 792, 684 818, 674 844"
              strokeWidth="4.5"
            />
            {/* Left flank branching magma fissure */}
            <path
              d="M 694 520 C 672 562, 658 604, 632 646 C 608 684, 594 724, 562 764 C 542 788, 524 808, 506 828"
              strokeWidth="3.8"
            />
            {/* Secondary left tributary crack */}
            <path
              d="M 634 644 C 646 678, 638 712, 622 748"
              strokeWidth="2.4"
            />
            {/* Right flank branching magma fissure */}
            <path
              d="M 744 519 C 764 560, 776 606, 804 648 C 828 684, 842 726, 874 768 C 892 792, 912 812, 932 832"
              strokeWidth="3.8"
            />
            {/* Secondary right tributary crack */}
            <path
              d="M 714 632 C 742 664, 762 702, 778 746"
              strokeWidth="2.5"
            />
          </g>

          {/* Incandescent White-Gold Molten Cores (#C5A059) */}
          <g
            fill="none"
            stroke="#C5A059"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Crater rim hot filament */}
            <path
              d="M 682 513 C 696 518, 708 519, 720 516 C 732 514, 744 518, 758 513"
              strokeWidth="2.2"
            />
            {/* Central core filament */}
            <path
              d="M 718 520 C 714 556, 724 592, 712 634 C 700 674, 716 718, 702 764 C 696 786, 688 806, 680 826"
              strokeWidth="1.9"
            />
            {/* Left flank core filament */}
            <path
              d="M 694 522 C 672 562, 658 604, 632 646 C 608 684, 594 724, 562 764"
              strokeWidth="1.6"
            />
            {/* Right flank core filament */}
            <path
              d="M 744 521 C 764 560, 776 606, 804 648 C 828 684, 842 726, 874 768"
              strokeWidth="1.6"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}