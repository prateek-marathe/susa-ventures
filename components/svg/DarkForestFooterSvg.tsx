import React from "react";

interface DarkForestFooterSvgProps {
  className?: string;
}

interface FernConfig {
  baseX: number;
  baseY: number;
  tipX: number;
  tipY: number;
  ctrlX: number;
  ctrlY: number;
  pinnaeCount: number;
  maxPinnaLen: number;
}

interface TropicalLeafSpec {
  x: number;
  y: number;
  scale: number;
  angleDeg: number;
  variant?: "lanceolate" | "cordate" | "ovate";
}

interface VineLeafSpec {
  stemX: number;
  stemY: number;
  side: -1 | 1;
  scale: number;
  angleDeg: number;
  fill: "#1A3828" | "#244B36";
}

function fmt(n: number): string {
  return n.toFixed(1);
}

function quadPoint(t: number, p0: number, p1: number, p2: number): number {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

function quadTangent(t: number, p0: number, p1: number, p2: number): number {
  return 2 * (1 - t) * (p1 - p0) + 2 * t * (p2 - p1);
}

/**
 * Generates an organic forest floor fern frond with a graceful arching rachis
 * and tapered pinnae leaflets along both flanks.
 */
function buildFernFrondPath(cfg: FernConfig): string {
  const {
    baseX,
    baseY,
    tipX,
    tipY,
    ctrlX,
    ctrlY,
    pinnaeCount,
    maxPinnaLen,
  } = cfg;

  const parts: string[] = [];

  // Tapered central rachis stem
  const dx0 = ctrlX - baseX;
  const dy0 = ctrlY - baseY;
  const len0 = Math.hypot(dx0, dy0) || 1;
  const nx0 = (-dy0 / len0) * 1.8;
  const ny0 = (dx0 / len0) * 1.8;

  parts.push(
    `M ${fmt(baseX - nx0)} ${fmt(baseY - ny0)} ` +
      `Q ${fmt(ctrlX - nx0 * 0.5)} ${fmt(ctrlY - ny0 * 0.5)}, ${fmt(tipX)} ${fmt(tipY)} ` +
      `Q ${fmt(ctrlX + nx0 * 0.5)} ${fmt(ctrlY + ny0 * 0.5)}, ${fmt(baseX + nx0)} ${fmt(baseY + ny0)} Z`
  );

  for (let i = 1; i <= pinnaeCount; i++) {
    const t = 0.12 + (i / (pinnaeCount + 1)) * 0.84;
    const px = quadPoint(t, baseX, ctrlX, tipX);
    const py = quadPoint(t, baseY, ctrlY, tipY);

    const tx = quadTangent(t, baseX, ctrlX, tipX);
    const ty = quadTangent(t, baseY, ctrlY, tipY);
    const tLen = Math.hypot(tx, ty) || 1;
    const ux = tx / tLen;
    const uy = ty / tLen;

    const perpX = -uy;
    const perpY = ux;

    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const pLen = maxPinnaLen * (0.25 + 0.8 * envelope);
    const pWidth = Math.max(2.2, pLen * 0.18);

    for (const side of [-1, 1] as const) {
      const dirX = ux * 0.44 + perpX * side * 0.9;
      const dirY = uy * 0.44 + perpY * side * 0.9;
      const dLen = Math.hypot(dirX, dirY) || 1;
      const fdx = dirX / dLen;
      const fdy = dirY / dLen;

      const lTipX = px + fdx * pLen;
      const lTipY = py + fdy * pLen + 2.5;

      const b1X = px - ux * (pWidth * 0.45);
      const b1Y = py - uy * (pWidth * 0.45);
      const b2X = px + ux * (pWidth * 0.55);
      const b2Y = py + uy * (pWidth * 0.55);

      const c1X = px + fdx * (pLen * 0.55) - ux * (pWidth * 0.65);
      const c1Y = py + fdy * (pLen * 0.55) - uy * (pWidth * 0.65);
      const c2X = px + fdx * (pLen * 0.55) + ux * (pWidth * 0.65);
      const c2Y = py + fdy * (pLen * 0.55) + uy * (pWidth * 0.65);

      parts.push(
        `M ${fmt(b1X)} ${fmt(b1Y)} ` +
          `Q ${fmt(c1X)} ${fmt(c1Y)}, ${fmt(lTipX)} ${fmt(lTipY)} ` +
          `Q ${fmt(c2X)} ${fmt(c2Y)}, ${fmt(b2X)} ${fmt(b2Y)} Z`
      );
    }
  }

  return parts.join(" ");
}

/**
 * Generates an individual undergrowth or canopy leaf silhouette.
 */
function buildUndergrowthLeafPath(spec: TropicalLeafSpec): string {
  const { x, y, scale, angleDeg, variant = "lanceolate" } = spec;
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const pt = (lx: number, ly: number): string => {
    const sx = lx * scale;
    const sy = ly * scale;
    const rx = x + sx * cos - sy * sin;
    const ry = y + sx * sin + sy * cos;
    return `${fmt(rx)} ${fmt(ry)}`;
  };

  if (variant === "cordate") {
    return (
      `M ${pt(0, 0)} ` +
      `C ${pt(-12, -18)}, ${pt(6, -38)}, ${pt(32, -32)} ` +
      `C ${pt(56, -26)}, ${pt(78, -12)}, ${pt(98, 0)} ` +
      `C ${pt(78, 12)}, ${pt(56, 26)}, ${pt(32, 32)} ` +
      `C ${pt(6, 38)}, ${pt(-12, 18)}, ${pt(0, 0)} Z`
    );
  }

  if (variant === "ovate") {
    return (
      `M ${pt(0, 0)} ` +
      `C ${pt(14, -18)}, ${pt(44, -22)}, ${pt(72, -10)} ` +
      `C ${pt(84, -4)}, ${pt(92, -1)}, ${pt(102, 0)} ` +
      `C ${pt(92, 1)}, ${pt(84, 4)}, ${pt(72, 10)} ` +
      `C ${pt(44, 22)}, ${pt(14, 18)}, ${pt(0, 0)} Z`
    );
  }

  // Lanceolate tropical blade
  return (
    `M ${pt(0, 0)} ` +
    `C ${pt(20, -14)}, ${pt(56, -16)}, ${pt(96, -5)} ` +
    `C ${pt(112, -1)}, ${pt(122, 1)}, ${pt(132, 3)} ` +
    `C ${pt(118, 7)}, ${pt(104, 12)}, ${pt(88, 15)} ` +
    `C ${pt(50, 20)}, ${pt(18, 13)}, ${pt(0, 0)} Z`
  );
}

/**
 * Generates one of the 8 detailed botanical leaves sprouting from the
 * extendable vine rope (#footer-vine-rope) with petiole, lamina, and midrib.
 */
function buildVineBotanicalLeaf(spec: VineLeafSpec): {
  blade: string;
  midrib: string;
} {
  const { stemX, stemY, scale, angleDeg } = spec;
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const pt = (lx: number, ly: number): string => {
    const sx = lx * scale;
    const sy = ly * scale;
    const rx = stemX + sx * cos - sy * sin;
    const ry = stemY + sx * sin + sy * cos;
    return `${fmt(rx)} ${fmt(ry)}`;
  };

  const blade =
    // Slender petiole joining the main vine stem
    `M ${pt(0, -1.4)} ` +
    `L ${pt(11, -1.4)} ` +
    // Upper broad botanical margin with subtle organic undulation & acuminate drip tip
    `C ${pt(19, -16)}, ${pt(44, -22)}, ${pt(68, -11)} ` +
    `C ${pt(79, -6)}, ${pt(87, -1.5)}, ${pt(96, 0)} ` +
    // Lower broad botanical margin returning to petiole
    `C ${pt(87, 1.5)}, ${pt(79, 6)}, ${pt(68, 11)} ` +
    `C ${pt(44, 22)}, ${pt(19, 16)}, ${pt(11, 1.4)} ` +
    `L ${pt(0, 1.4)} Z`;

  const midrib = `M ${pt(8, 0)} Q ${pt(46, -1.2)}, ${pt(86, 0)}`;

  return { blade, midrib };
}

const VINE_LEAVES: VineLeafSpec[] = [
  { stemX: 214, stemY: 28, side: -1, scale: 0.92, angleDeg: 146, fill: "#1A3828" },
  { stemX: 216, stemY: 88, side: 1, scale: 1.0, angleDeg: 32, fill: "#244B36" },
  { stemX: 213, stemY: 150, side: -1, scale: 1.05, angleDeg: 142, fill: "#244B36" },
  { stemX: 217, stemY: 212, side: 1, scale: 0.96, angleDeg: 36, fill: "#1A3828" },
  { stemX: 214, stemY: 274, side: -1, scale: 1.02, angleDeg: 148, fill: "#1A3828" },
  { stemX: 216, stemY: 336, side: 1, scale: 1.08, angleDeg: 30, fill: "#244B36" },
  { stemX: 213, stemY: 398, side: -1, scale: 0.95, angleDeg: 144, fill: "#244B36" },
  { stemX: 216, stemY: 458, side: 1, scale: 0.88, angleDeg: 38, fill: "#1A3828" },
];

export function DarkForestFooterSvg({ className }: DarkForestFooterSvgProps) {
  // Layer 3 (#0E2017) mid-foreground fern clusters across the forest floor
  const midFerns = [
    // Left flank ferns framing the perch approach
    buildFernFrondPath({
      baseX: 85,
      baseY: 645,
      tipX: 16,
      tipY: 545,
      ctrlX: 36,
      ctrlY: 585,
      pinnaeCount: 11,
      maxPinnaLen: 34,
    }),
    buildFernFrondPath({
      baseX: 98,
      baseY: 648,
      tipX: 132,
      tipY: 548,
      ctrlX: 102,
      ctrlY: 590,
      pinnaeCount: 10,
      maxPinnaLen: 30,
    }),
    // Right of gorilla perch (x=310..560)
    buildFernFrondPath({
      baseX: 345,
      baseY: 642,
      tipX: 292,
      tipY: 545,
      ctrlX: 306,
      ctrlY: 586,
      pinnaeCount: 11,
      maxPinnaLen: 34,
    }),
    buildFernFrondPath({
      baseX: 362,
      baseY: 644,
      tipX: 438,
      tipY: 556,
      ctrlX: 406,
      ctrlY: 588,
      pinnaeCount: 11,
      maxPinnaLen: 36,
    }),
    // Center floor fern clusters (x=580..920)
    buildFernFrondPath({
      baseX: 620,
      baseY: 650,
      tipX: 548,
      tipY: 562,
      ctrlX: 576,
      ctrlY: 596,
      pinnaeCount: 11,
      maxPinnaLen: 35,
    }),
    buildFernFrondPath({
      baseX: 642,
      baseY: 652,
      tipX: 718,
      tipY: 568,
      ctrlX: 686,
      ctrlY: 598,
      pinnaeCount: 10,
      maxPinnaLen: 32,
    }),
    buildFernFrondPath({
      baseX: 895,
      baseY: 648,
      tipX: 822,
      tipY: 558,
      ctrlX: 850,
      ctrlY: 592,
      pinnaeCount: 11,
      maxPinnaLen: 35,
    }),
    buildFernFrondPath({
      baseX: 916,
      baseY: 650,
      tipX: 994,
      tipY: 564,
      ctrlX: 962,
      ctrlY: 596,
      pinnaeCount: 11,
      maxPinnaLen: 34,
    }),
    // Right flank ferns (x=1120..1360)
    buildFernFrondPath({
      baseX: 1185,
      baseY: 642,
      tipX: 1106,
      tipY: 546,
      ctrlX: 1138,
      ctrlY: 584,
      pinnaeCount: 12,
      maxPinnaLen: 38,
    }),
    buildFernFrondPath({
      baseX: 1210,
      baseY: 644,
      tipX: 1288,
      tipY: 550,
      ctrlX: 1256,
      ctrlY: 586,
      pinnaeCount: 11,
      maxPinnaLen: 36,
    }),
  ];

  // Layer 4 (#142B1F) foreground ferns & broad tropical undergrowth leaves
  const foregroundFerns = [
    buildFernFrondPath({
      baseX: 48,
      baseY: 678,
      tipX: 115,
      tipY: 592,
      ctrlX: 74,
      ctrlY: 626,
      pinnaeCount: 10,
      maxPinnaLen: 30,
    }),
    buildFernFrondPath({
      baseX: 485,
      baseY: 678,
      tipX: 418,
      tipY: 592,
      ctrlX: 444,
      ctrlY: 626,
      pinnaeCount: 10,
      maxPinnaLen: 32,
    }),
    buildFernFrondPath({
      baseX: 505,
      baseY: 678,
      tipX: 576,
      tipY: 598,
      ctrlX: 546,
      ctrlY: 628,
      pinnaeCount: 10,
      maxPinnaLen: 30,
    }),
    buildFernFrondPath({
      baseX: 775,
      baseY: 678,
      tipX: 708,
      tipY: 594,
      ctrlX: 734,
      ctrlY: 628,
      pinnaeCount: 10,
      maxPinnaLen: 32,
    }),
    buildFernFrondPath({
      baseX: 795,
      baseY: 678,
      tipX: 866,
      tipY: 596,
      ctrlX: 836,
      ctrlY: 628,
      pinnaeCount: 10,
      maxPinnaLen: 31,
    }),
    buildFernFrondPath({
      baseX: 1065,
      baseY: 678,
      tipX: 996,
      tipY: 588,
      ctrlX: 1024,
      ctrlY: 624,
      pinnaeCount: 11,
      maxPinnaLen: 34,
    }),
    buildFernFrondPath({
      baseX: 1345,
      baseY: 678,
      tipX: 1265,
      tipY: 584,
      ctrlX: 1296,
      ctrlY: 622,
      pinnaeCount: 11,
      maxPinnaLen: 35,
    }),
  ];

  const foregroundLeaves = [
    // Subtle mossy leaf accents flanking the gorilla perch (leaving x=145..275 clear at y=580)
    buildUndergrowthLeafPath({ x: 132, y: 586, scale: 0.55, angleDeg: -152, variant: "ovate" }),
    buildUndergrowthLeafPath({ x: 288, y: 586, scale: 0.58, angleDeg: -26, variant: "ovate" }),
    // Bottom undergrowth clusters
    buildUndergrowthLeafPath({ x: 320, y: 668, scale: 0.95, angleDeg: -135, variant: "cordate" }),
    buildUndergrowthLeafPath({ x: 340, y: 672, scale: 1.05, angleDeg: -48, variant: "lanceolate" }),
    buildUndergrowthLeafPath({ x: 650, y: 674, scale: 1.0, angleDeg: -128, variant: "ovate" }),
    buildUndergrowthLeafPath({ x: 670, y: 676, scale: 1.1, angleDeg: -42, variant: "cordate" }),
    buildUndergrowthLeafPath({ x: 960, y: 672, scale: 1.05, angleDeg: -138, variant: "lanceolate" }),
    buildUndergrowthLeafPath({ x: 985, y: 674, scale: 0.95, angleDeg: -36, variant: "ovate" }),
    buildUndergrowthLeafPath({ x: 1180, y: 668, scale: 1.15, angleDeg: -142, variant: "cordate" }),
    buildUndergrowthLeafPath({ x: 1210, y: 672, scale: 1.1, angleDeg: -32, variant: "lanceolate" }),
  ];

  const canopyOverhangLeaves = [
    // Upper-left canopy leaf clusters (stopping before x=175 so x=215 vine path is clear)
    buildUndergrowthLeafPath({ x: 75, y: 74, scale: 0.95, angleDeg: 28, variant: "ovate" }),
    buildUndergrowthLeafPath({ x: 112, y: 98, scale: 0.85, angleDeg: 54, variant: "lanceolate" }),
    buildUndergrowthLeafPath({ x: 142, y: 46, scale: 0.8, angleDeg: 18, variant: "cordate" }),
    // Upper-center-right canopy leaf clusters (starting after x=275)
    buildUndergrowthLeafPath({ x: 315, y: 38, scale: 0.88, angleDeg: 146, variant: "ovate" }),
    buildUndergrowthLeafPath({ x: 365, y: 52, scale: 0.95, angleDeg: 32, variant: "lanceolate" }),
    buildUndergrowthLeafPath({ x: 1045, y: 44, scale: 0.92, angleDeg: 148, variant: "cordate" }),
    buildUndergrowthLeafPath({ x: 1165, y: 78, scale: 1.05, angleDeg: 154, variant: "ovate" }),
    buildUndergrowthLeafPath({ x: 1285, y: 112, scale: 1.1, angleDeg: 142, variant: "lanceolate" }),
  ];

  return (
    <svg
      className={className}
      viewBox="0 0 1440 680"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {/* =====================================================================
          1. DENSE NOCTURNAL FOREST FLOOR (#footer-forest-bg)
          Four layered depth planes (#040906 -> #08130D -> #0E2017 -> #142B1F)
      ===================================================================== */}
      <g id="footer-forest-bg">
        {/* -----------------------------------------------------------------
            PLANE 1 (#040906): Deepest Nocturnal Silhouettes & Distant Trunks
        ----------------------------------------------------------------- */}
        <g fill="#040906">
          {/* Distant background tree trunks */}
          <path d="M 96 -20 L 164 -20 C 156 180, 152 390, 168 620 L 82 620 C 98 390, 102 180, 96 -20 Z" />
          <path d="M 332 -20 L 382 -20 C 376 195, 378 410, 392 620 L 320 620 C 332 410, 336 195, 332 -20 Z" />
          <path d="M 1068 -20 L 1118 -20 C 1112 195, 1116 410, 1128 620 L 1056 620 C 1066 410, 1072 195, 1068 -20 Z" />
          <path d="M 1272 -20 L 1344 -20 C 1336 185, 1334 395, 1352 620 L 1262 620 C 1276 395, 1278 185, 1272 -20 Z" />

          {/* Distant overarching upper canopy silhouette */}
          <path d="M -20 -20 L 1460 -20 L 1460 95 C 1340 125, 1210 110, 1090 78 C 960 44, 830 58, 710 42 C 590 26, 460 54, 340 72 C 265 82, 245 48, 215 44 C 185 48, 155 88, 80 108 L -20 118 Z" />

          {/* Deepest forest floor mound across full width */}
          <path d="M -30 555 C 140 538, 310 558, 490 548 C 670 538, 860 556, 1050 544 C 1220 534, 1350 548, 1470 540 L 1470 685 L -30 685 Z" />
        </g>

        {/* -----------------------------------------------------------------
            PLANE 2 (#08130D): Mid-Deep Ancient Trunks & Canopy Boughs
        ----------------------------------------------------------------- */}
        <g fill="#08130D">
          {/* Left mid-deep trunk with buttress roots */}
          <path d="M 28 -20 L 124 -20 C 114 165, 112 365, 134 575 C 148 612, 178 646, 215 685 L 12 685 C 24 445, 32 210, 28 -20 Z" />

          {/* Right mid-deep trunk with buttress roots */}
          <path d="M 1316 -20 L 1412 -20 C 1406 210, 1414 445, 1428 685 L 1222 685 C 1262 644, 1292 610, 1306 572 C 1326 365, 1324 165, 1316 -20 Z" />

          {/* Overhanging upper-left & upper-right secondary boughs */}
          <path d="M -20 35 C 75 45, 145 72, 188 106 C 142 88, 72 78, -20 86 Z" />
          <path d="M 1460 28 C 1315 36, 1175 68, 1055 118 C 1165 86, 1305 74, 1460 84 Z" />
          <path d="M 268 -20 C 345 24, 445 48, 565 56 C 455 34, 365 8, 315 -20 Z" />
          <path d="M 1165 -20 C 1075 26, 965 52, 835 62 C 955 38, 1055 10, 1112 -20 Z" />

          {/* Mid-deep undulating undergrowth floor bank */}
          <path d="M -30 582 C 120 568, 285 588, 465 576 C 645 564, 835 584, 1025 572 C 1195 562, 1340 578, 1470 568 L 1470 685 L -30 685 Z" />
        </g>

        {/* -----------------------------------------------------------------
            PLANE 3 (#0E2017): Mid-Foreground Hero Edge Trees, Vines & Ferns
        ----------------------------------------------------------------- */}
        <g fill="#0E2017">
          {/* Towering Left Edge Ancient Trunk & Flared Roots */}
          <path d="M -40 -20 L 76 -20 C 64 155, 62 345, 86 532 C 102 568, 132 586, 178 614 L 142 685 L -40 685 Z" />

          {/* Towering Right Edge Ancient Trunk & Flared Roots */}
          <path d="M 1364 -20 L 1480 -20 L 1480 685 L 1236 685 C 1278 638, 1316 594, 1348 544 C 1376 352, 1374 158, 1364 -20 Z" />

          {/* Sweeping Overhanging Foreground Branches Across Top */}
          <path d="M -30 -10 L 185 -10 C 148 34, 98 68, 36 96 L -30 112 Z" />
          <path d="M 262 -10 L 495 -10 C 425 22, 345 38, 272 44 C 266 24, 264 6, 262 -10 Z" />
          <path d="M 965 -10 L 1470 -10 L 1470 124 C 1365 88, 1255 62, 1135 46 C 1068 36, 1012 18, 965 -10 Z" />

          {/* Canopy overhang leaves */}
          {canopyOverhangLeaves.map((d, idx) => (
            <path key={`canopy-leaf-${idx}`} d={d} />
          ))}

          {/* Mid-foreground floor bank & layered ferns */}
          <path d="M -30 608 C 145 596, 325 612, 515 602 C 705 592, 895 610, 1085 600 C 1245 592, 1365 604, 1470 596 L 1470 685 L -30 685 Z" />
          {midFerns.map((d, idx) => (
            <path key={`mid-fern-${idx}`} d={d} />
          ))}
        </g>

        {/* -----------------------------------------------------------------
            PLANE 4 (#142B1F): Foreground Root Perch (x=210, y=580) & Undergrowth
        ----------------------------------------------------------------- */}
        <g fill="#142B1F">
          {/* FLAT-TOPPED MOSSY ROOT PERCH CENTERED AT x=210, y=580 */}
          {/* Main sculpted root platform where the gorilla sits */}
          <path
            d={
              // Flat-topped mossy landing surface centered at (210, 580)
              "M 132 583 " +
              "C 158 579, 184 580, 210 580 " +
              "C 236 580, 262 579, 288 583 " +
              // Right shoulder curving down into spreading anchor roots
              "C 304 586, 314 598, 328 616 " +
              "C 346 638, 368 662, 394 685 " +
              "L 326 685 " +
              "C 308 664, 294 644, 282 628 " +
              // Central root arch / hollow under the perch
              "C 264 648, 254 666, 248 685 " +
              "L 184 685 " +
              "C 188 662, 194 642, 202 626 " +
              "C 178 642, 158 662, 142 685 " +
              "L 68 685 " +
              // Left root buttress sweeping up from the ancient edge trunk
              "C 84 646, 98 614, 114 594 " +
              "C 120 586, 126 584, 132 583 Z"
            }
          />

          {/* Secondary intertwined root tendril hugging the perch edge */}
          <path d="M 102 608 C 142 594, 186 592, 232 595 C 266 597, 294 606, 316 624 C 292 612, 264 606, 230 604 C 186 601, 144 604, 102 608 Z" />

          {/* Foreground undergrowth carpet spanning the entire bottom edge */}
          <path d="M -30 634 C 155 624, 345 638, 535 628 C 725 618, 915 636, 1105 626 C 1255 618, 1370 628, 1470 622 L 1470 685 L -30 685 Z" />

          {/* Foreground ferns & tropical undergrowth leaves */}
          {foregroundFerns.map((d, idx) => (
            <path key={`fg-fern-${idx}`} d={d} />
          ))}
          {foregroundLeaves.map((d, idx) => (
            <path key={`fg-leaf-${idx}`} d={d} />
          ))}
        </g>

        {/* Subtle Bark & Root Grain Highlights on the Perch (#1C3A2B) */}
        <g
          fill="none"
          stroke="#1C3A2B"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.7"
        >
          <path d="M 142 585 C 176 583, 244 583, 278 585" />
          <path d="M 118 616 C 158 608, 212 608, 268 616" />
          <path d="M 284 624 C 304 644, 322 664, 342 682" />
        </g>
      </g>

      {/* =====================================================================
          2. EXTENDABLE LEAFY ROOT ROPE (#footer-vine-rope)
          Positioned directly above the gorilla perch at x=215, spanning
          vertically from y=-40 down to y=505 with 8 botanical leaves.
      ===================================================================== */}
      <g
        id="footer-vine-rope"
        style={{ transformOrigin: "215px 0px" }}
      >
        {/* Primary twisted aerial root vine (#vine-stem) */}
        <path
          id="vine-stem"
          d="M 215 -40 C 210 35, 220 110, 214 185 C 209 260, 221 335, 214 410 C 211 448, 216 478, 215 505"
          fill="none"
          stroke="#1A3828"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Intertwined secondary aerial root strand for organic rope twist */}
        <path
          d="M 217 -40 C 222 35, 210 110, 217 185 C 222 260, 210 335, 217 410 C 219 448, 214 478, 215 505"
          fill="none"
          stroke="#244B36"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.9"
        />

        {/* Curled grasping root knot at the bottom tip (215, 505) */}
        <path
          d="M 215 496 C 222 496, 224 504, 218 507 C 212 509, 208 504, 212 499"
          fill="none"
          stroke="#244B36"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* 8 Detailed Botanical Leaves Sprouting Along Both Sides */}
        <g id="vine-botanical-leaves">
          {VINE_LEAVES.map((leaf, idx) => {
            const { blade, midrib } = buildVineBotanicalLeaf(leaf);
            return (
              <g key={`vine-leaf-${idx}`}>
                <path d={blade} fill={leaf.fill} />
                <path
                  d={midrib}
                  fill="none"
                  stroke={leaf.fill === "#1A3828" ? "#2E5E44" : "#142B1F"}
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
}