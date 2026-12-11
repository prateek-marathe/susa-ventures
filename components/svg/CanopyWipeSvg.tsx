import React from "react";

interface CanopyWipeSvgProps {
  className?: string;
}

interface FrondConfig {
  startX: number;
  startY: number;
  ctrl1X: number;
  ctrl1Y: number;
  ctrl2X: number;
  ctrl2Y: number;
  endX: number;
  endY: number;
  leafletCount: number;
  maxLeafletLen: number;
  droop: number;
  flip?: boolean;
}

interface LeafConfig {
  cx: number;
  cy: number;
  scale: number;
  angleDeg: number;
  variant?: "monstera" | "lanceolate" | "cordate";
}

interface VineConfig {
  topX: number;
  topY: number;
  length: number;
  sway: number;
  leafPairs: number;
  leafScale: number;
}

function cubicPoint(
  t: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number
): number {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * p1 +
    3 * mt * t * t * p2 +
    t * t * t * p3
  );
}

function cubicTangent(
  t: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number
): number {
  const mt = 1 - t;
  return (
    3 * mt * mt * (p1 - p0) +
    6 * mt * t * (p2 - p1) +
    3 * t * t * (p3 - p2)
  );
}

function fmt(n: number): string {
  return n.toFixed(1);
}

/**
 * Generates an organic pinnate palm frond with a tapering curved rachis
 * and individual bezier-curved leaflets radiating along both sides.
 */
function buildPalmFrondPath(cfg: FrondConfig): string {
  const {
    startX,
    startY,
    ctrl1X,
    ctrl1Y,
    ctrl2X,
    ctrl2Y,
    endX,
    endY,
    leafletCount,
    maxLeafletLen,
    droop,
  } = cfg;

  const parts: string[] = [];

  // Tapered rachis spine
  const spineThickness = Math.max(2.6, maxLeafletLen * 0.045);
  const dx0 = ctrl1X - startX;
  const dy0 = ctrl1Y - startY;
  const len0 = Math.hypot(dx0, dy0) || 1;
  const nx0 = (-dy0 / len0) * spineThickness;
  const ny0 = (dx0 / len0) * spineThickness;

  parts.push(
    `M ${fmt(startX - nx0)} ${fmt(startY - ny0)} ` +
      `C ${fmt(ctrl1X - nx0 * 0.7)} ${fmt(ctrl1Y - ny0 * 0.7)}, ` +
      `${fmt(ctrl2X - nx0 * 0.25)} ${fmt(ctrl2Y - ny0 * 0.25)}, ` +
      `${fmt(endX)} ${fmt(endY)} ` +
      `C ${fmt(ctrl2X + nx0 * 0.25)} ${fmt(ctrl2Y + ny0 * 0.25)}, ` +
      `${fmt(ctrl1X + nx0 * 0.7)} ${fmt(ctrl1Y + ny0 * 0.7)}, ` +
      `${fmt(startX + nx0)} ${fmt(startY + ny0)} Z`
  );

  // Individual leaflets along both upper and lower flanks of the rachis
  for (let i = 1; i <= leafletCount; i++) {
    const t = 0.08 + (i / (leafletCount + 1)) * 0.88;
    const px = cubicPoint(t, startX, ctrl1X, ctrl2X, endX);
    const py = cubicPoint(t, startY, ctrl1Y, ctrl2Y, endY);

    const tx = cubicTangent(t, startX, ctrl1X, ctrl2X, endX);
    const ty = cubicTangent(t, startY, ctrl1Y, ctrl2Y, endY);
    const tLen = Math.hypot(tx, ty) || 1;
    const ux = tx / tLen;
    const uy = ty / tLen;

    // Perpendicular unit vectors
    const perpX = -uy;
    const perpY = ux;

    // Bell-curve envelope for realistic palm leaflet length
    const envelope = Math.sin(Math.pow(t, 0.75) * Math.PI);
    const len = maxLeafletLen * (0.28 + 0.78 * envelope);
    const width = Math.max(3.2, len * 0.135);

    for (const side of [-1, 1] as const) {
      const harmonic = Math.sin(i * 1.9 + side * 0.8) * 0.08;
      const leafletLen = len * (1 + harmonic);

      // Sweep forward toward frond apex + gravity droop
      const forwardSweep = 0.48 + t * 0.28;
      const dirX = ux * forwardSweep + perpX * side * 0.88;
      const dirY = uy * forwardSweep + perpY * side * 0.88;
      const dNorm = Math.hypot(dirX, dirY) || 1;
      const fdx = dirX / dNorm;
      const fdy = dirY / dNorm;

      const tipX = px + fdx * leafletLen;
      const tipY = py + fdy * leafletLen + droop * (0.4 + t * 0.7);

      const base1X = px - ux * (width * 0.45);
      const base1Y = py - uy * (width * 0.45);
      const base2X = px + ux * (width * 0.55);
      const base2Y = py + uy * (width * 0.55);

      const mid1X = px + fdx * (leafletLen * 0.52) - ux * (width * 0.65);
      const mid1Y =
        py + fdy * (leafletLen * 0.52) - uy * (width * 0.65) + droop * 0.22;

      const mid2X = px + fdx * (leafletLen * 0.56) + ux * (width * 0.55);
      const mid2Y =
        py + fdy * (leafletLen * 0.56) + uy * (width * 0.55) + droop * 0.32;

      parts.push(
        `M ${fmt(base1X)} ${fmt(base1Y)} ` +
          `C ${fmt(mid1X)} ${fmt(mid1Y)}, ` +
          `${fmt(tipX - fdx * 8)} ${fmt(tipY - fdy * 6 - 2)}, ` +
          `${fmt(tipX)} ${fmt(tipY)} ` +
          `C ${fmt(tipX - fdx * 6)} ${fmt(tipY - fdy * 4 + 3)}, ` +
          `${fmt(mid2X)} ${fmt(mid2Y)}, ` +
          `${fmt(base2X)} ${fmt(base2Y)} Z`
      );
    }
  }

  return parts.join(" ");
}

/**
 * Generates an organic broad tropical leaf (lobed monstera/philodendron or curved blade)
 * oriented around (cx, cy) at angleDeg.
 */
function buildTropicalLeafPath(cfg: LeafConfig): string {
  const { cx, cy, scale, angleDeg, variant = "monstera" } = cfg;
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const pt = (lx: number, ly: number): string => {
    const sx = lx * scale;
    const sy = ly * scale;
    const rx = cx + sx * cos - sy * sin;
    const ry = cy + sx * sin + sy * cos;
    return `${fmt(rx)} ${fmt(ry)}`;
  };

  if (variant === "lanceolate") {
    return (
      `M ${pt(0, 0)} ` +
      `C ${pt(24, -22)}, ${pt(68, -26)}, ${pt(118, -8)} ` +
      `C ${pt(136, -2)}, ${pt(150, 2)}, ${pt(164, 5)} ` +
      `C ${pt(146, 11)}, ${pt(128, 18)}, ${pt(108, 22)} ` +
      `C ${pt(62, 30)}, ${pt(22, 20)}, ${pt(0, 0)} Z`
    );
  }

  if (variant === "cordate") {
    return (
      `M ${pt(0, 0)} ` +
      `C ${pt(-18, -24)}, ${pt(6, -54)}, ${pt(42, -46)} ` +
      `C ${pt(74, -39)}, ${pt(106, -18)}, ${pt(134, 0)} ` +
      `C ${pt(106, 18)}, ${pt(74, 39)}, ${pt(42, 46)} ` +
      `C ${pt(6, 54)}, ${pt(-18, 24)}, ${pt(0, 0)} Z`
    );
  }

  // Deeply lobed tropical monstera / philodendron silhouette
  return (
    `M ${pt(0, 0)} ` +
    // Upper auricle lobe
    `C ${pt(-20, -18)}, ${pt(-14, -48)}, ${pt(16, -52)} ` +
    `C ${pt(34, -54)}, ${pt(44, -40)}, ${pt(40, -24)} ` +
    // First sinus & second upper lobe
    `C ${pt(46, -26)}, ${pt(54, -48)}, ${pt(74, -46)} ` +
    `C ${pt(92, -44)}, ${pt(96, -26)}, ${pt(86, -16)} ` +
    // Second sinus & third upper lobe
    `C ${pt(94, -17)}, ${pt(104, -32)}, ${pt(120, -26)} ` +
    `C ${pt(134, -20)}, ${pt(132, -8)}, ${pt(122, -4)} ` +
    // Acuminate drip tip
    `C ${pt(136, -2)}, ${pt(150, 0)}, ${pt(162, 3)} ` +
    `C ${pt(148, 7)}, ${pt(135, 8)}, ${pt(122, 7)} ` +
    // Lower third lobe
    `C ${pt(132, 13)}, ${pt(130, 26)}, ${pt(115, 29)} ` +
    `C ${pt(100, 32)}, ${pt(92, 18)}, ${pt(85, 16)} ` +
    // Lower second lobe
    `C ${pt(92, 29)}, ${pt(86, 47)}, ${pt(68, 48)} ` +
    `C ${pt(50, 49)}, ${pt(44, 28)}, ${pt(38, 25)} ` +
    // Lower auricle lobe back to petiole
    `C ${pt(42, 42)}, ${pt(30, 56)}, ${pt(12, 52)} ` +
    `C ${pt(-16, 46)}, ${pt(-20, 18)}, ${pt(0, 0)} Z`
  );
}

/**
 * Generates a sinuous draping liana vine with alternating petiolate leaves.
 */
function buildHangingVinePath(cfg: VineConfig): string {
  const { topX, topY, length, sway, leafPairs, leafScale } = cfg;
  const endY = topY + length;
  const c1x = topX + sway;
  const c1y = topY + length * 0.34;
  const c2x = topX - sway * 0.85;
  const c2y = topY + length * 0.68;
  const endX = topX + sway * 0.35;

  const parts: string[] = [];

  // Tapered vine tendril
  parts.push(
    `M ${fmt(topX - 2.4)} ${fmt(topY)} ` +
      `C ${fmt(c1x - 2)} ${fmt(c1y)}, ${fmt(c2x - 1.5)} ${fmt(c2y)}, ${fmt(endX)} ${fmt(endY)} ` +
      `C ${fmt(c2x + 1.5)} ${fmt(c2y)}, ${fmt(c1x + 2)} ${fmt(c1y)}, ${fmt(topX + 2.4)} ${fmt(topY)} Z`
  );

  // Alternating pointed leaves along the vine
  for (let i = 1; i <= leafPairs; i++) {
    const t = i / (leafPairs + 0.6);
    const vx = cubicPoint(t, topX, c1x, c2x, endX);
    const vy = cubicPoint(t, topY, c1y, c2y, endY);
    const dir = i % 2 === 0 ? 1 : -1;
    const s = leafScale * (1 - t * 0.25);

    const tipX = vx + dir * 28 * s;
    const tipY = vy + 22 * s;
    const ctrlAX = vx + dir * 18 * s;
    const ctrlAY = vy - 4 * s;
    const ctrlBX = vx + dir * 8 * s;
    const ctrlBY = vy + 22 * s;

    parts.push(
      `M ${fmt(vx)} ${fmt(vy)} ` +
        `C ${fmt(ctrlAX)} ${fmt(ctrlAY)}, ${fmt(tipX - dir * 2 * s)} ${fmt(tipY - 8 * s)}, ${fmt(tipX)} ${fmt(tipY)} ` +
        `C ${fmt(tipX - dir * 10 * s)} ${fmt(tipY + 2 * s)}, ${fmt(ctrlBX)} ${fmt(ctrlBY)}, ${fmt(vx)} ${fmt(vy + 2)} Z`
    );
  }

  return parts.join(" ");
}

/**
 * Builds a dense, gap-free botanical foliage wall anchored to either the left
 * or right edge with a scalloped, leaf-serrated inner silhouette extending past x=720.
 */
function buildBotanicalWallPath(
  side: "left" | "right",
  baseReach: number,
  waveAmp: number,
  phase: number
): string {
  const isLeft = side === "left";
  const anchorX = isLeft ? -160 : 1600;
  const dir = isLeft ? 1 : -1;

  const yStart = -110;
  const yEnd = 1010;
  const steps = 26;
  const stepY = (yEnd - yStart) / steps;

  const startEdgeX = anchorX + dir * (baseReach + Math.sin(phase) * waveAmp);
  const commands: string[] = [
    `M ${fmt(anchorX)} ${fmt(yStart)}`,
    `L ${fmt(startEdgeX)} ${fmt(yStart)}`,
  ];

  for (let i = 0; i < steps; i++) {
    const y0 = yStart + i * stepY;
    const y1 = y0 + stepY;
    const yMid = (y0 + y1) * 0.5;

    const wave0 =
      Math.sin(i * 0.65 + phase) * waveAmp +
      Math.cos(i * 1.45 + phase * 0.7) * (waveAmp * 0.45);
    const wave1 =
      Math.sin((i + 1) * 0.65 + phase) * waveAmp +
      Math.cos((i + 1) * 1.45 + phase * 0.7) * (waveAmp * 0.45);

    const x0 = anchorX + dir * (baseReach + wave0);
    const x1 = anchorX + dir * (baseReach + wave1);

    // Protruding pointed botanical leaf lobe + tucked sinus notch
    const lobeTipX = Math.max(x0, x1) * (isLeft ? 1 : 0) +
      Math.min(x0, x1) * (isLeft ? 0 : 1) +
      dir * (26 + ((i * 17) % 24));
    const lobeTipY = y0 + stepY * 0.42;

    const notchX =
      (x0 + x1) * 0.5 - dir * (10 + ((i * 11) % 14));
    const notchY = y0 + stepY * 0.76;

    commands.push(
      `C ${fmt(x0 + dir * 18)} ${fmt(y0 + stepY * 0.14)}, ` +
        `${fmt(lobeTipX - dir * 6)} ${fmt(lobeTipY - 9)}, ` +
        `${fmt(lobeTipX)} ${fmt(lobeTipY)} ` +
        `C ${fmt(lobeTipX - dir * 10)} ${fmt(lobeTipY + 10)}, ` +
        `${fmt(notchX + dir * 8)} ${fmt(notchY - 6)}, ` +
        `${fmt(notchX)} ${fmt(notchY)} ` +
        `C ${fmt(notchX + dir * 6)} ${fmt(notchY + 7)}, ` +
        `${fmt(x1 + dir * 10)} ${fmt(yMid + stepY * 0.35)}, ` +
        `${fmt(x1)} ${fmt(y1)}`
    );
  }

  commands.push(`L ${fmt(anchorX)} ${fmt(yEnd)} Z`);
  return commands.join(" ");
}

export function CanopyWipeSvg({ className }: CanopyWipeSvgProps) {
  // Deep background walls (Layer 1) interlock past x=720 across 100% of vertical height
  // Left anchor = -160 + 935 = +775 (lobes to +815)
  // Right anchor = 1600 - 935 = +665 (lobes to +625) -> 150px+ airtight overlap across center
  const leftWall1 = buildBotanicalWallPath("left", 935, 36, 0.4);
  const rightWall1 = buildBotanicalWallPath("right", 935, 36, 2.1);

  // Layer 2 mid-deep foliage walls also interlock across center
  const leftWall2 = buildBotanicalWallPath("left", 885, 52, 1.3);
  const rightWall2 = buildBotanicalWallPath("right", 885, 52, 3.4);

  // Layer 1 Palm Fronds & Vines
  const left1Fronds = [
    buildPalmFrondPath({
      startX: 480,
      startY: 110,
      ctrl1X: 620,
      ctrl1Y: 70,
      ctrl2X: 740,
      ctrl2Y: 115,
      endX: 845,
      endY: 195,
      leafletCount: 14,
      maxLeafletLen: 68,
      droop: 16,
    }),
    buildPalmFrondPath({
      startX: 520,
      startY: 790,
      ctrl1X: 650,
      ctrl1Y: 730,
      ctrl2X: 760,
      ctrl2Y: 750,
      endX: 855,
      endY: 810,
      leafletCount: 13,
      maxLeafletLen: 64,
      droop: 14,
    }),
  ];

  const right1Fronds = [
    buildPalmFrondPath({
      startX: 960,
      startY: 140,
      ctrl1X: 820,
      ctrl1Y: 95,
      ctrl2X: 700,
      ctrl2Y: 140,
      endX: 595,
      endY: 220,
      leafletCount: 14,
      maxLeafletLen: 68,
      droop: 16,
    }),
    buildPalmFrondPath({
      startX: 920,
      startY: 770,
      ctrl1X: 790,
      ctrl1Y: 710,
      ctrl2X: 680,
      ctrl2Y: 735,
      endX: 585,
      endY: 795,
      leafletCount: 13,
      maxLeafletLen: 64,
      droop: 14,
    }),
  ];

  // Layer 2 Detailed Fronds, Leaves & Vines
  const left2Fronds = [
    buildPalmFrondPath({
      startX: 340,
      startY: 40,
      ctrl1X: 520,
      ctrl1Y: 10,
      ctrl2X: 675,
      ctrl2Y: 65,
      endX: 805,
      endY: 165,
      leafletCount: 16,
      maxLeafletLen: 76,
      droop: 18,
    }),
    buildPalmFrondPath({
      startX: 390,
      startY: 455,
      ctrl1X: 545,
      ctrl1Y: 410,
      ctrl2X: 675,
      ctrl2Y: 445,
      endX: 785,
      endY: 520,
      leafletCount: 15,
      maxLeafletLen: 70,
      droop: 15,
    }),
    buildPalmFrondPath({
      startX: 360,
      startY: 850,
      ctrl1X: 530,
      ctrl1Y: 785,
      ctrl2X: 680,
      ctrl2Y: 800,
      endX: 800,
      endY: 865,
      leafletCount: 15,
      maxLeafletLen: 74,
      droop: 16,
    }),
  ];

  const right2Fronds = [
    buildPalmFrondPath({
      startX: 1100,
      startY: 55,
      ctrl1X: 920,
      ctrl1Y: 20,
      ctrl2X: 765,
      ctrl2Y: 75,
      endX: 635,
      endY: 175,
      leafletCount: 16,
      maxLeafletLen: 76,
      droop: 18,
    }),
    buildPalmFrondPath({
      startX: 1050,
      startY: 430,
      ctrl1X: 895,
      ctrl1Y: 385,
      ctrl2X: 765,
      ctrl2Y: 425,
      endX: 655,
      endY: 500,
      leafletCount: 15,
      maxLeafletLen: 70,
      droop: 15,
    }),
    buildPalmFrondPath({
      startX: 1080,
      startY: 845,
      ctrl1X: 910,
      ctrl1Y: 780,
      ctrl2X: 760,
      ctrl2Y: 795,
      endX: 640,
      endY: 860,
      leafletCount: 15,
      maxLeafletLen: 74,
      droop: 16,
    }),
  ];

  const left2Vines = [
    buildHangingVinePath({
      topX: 665,
      topY: -20,
      length: 340,
      sway: 24,
      leafPairs: 8,
      leafScale: 1.05,
    }),
    buildHangingVinePath({
      topX: 735,
      topY: 180,
      length: 310,
      sway: -20,
      leafPairs: 7,
      leafScale: 0.95,
    }),
  ];

  const right2Vines = [
    buildHangingVinePath({
      topX: 775,
      topY: -15,
      length: 360,
      sway: -26,
      leafPairs: 8,
      leafScale: 1.05,
    }),
    buildHangingVinePath({
      topX: 705,
      topY: 240,
      length: 295,
      sway: 22,
      leafPairs: 7,
      leafScale: 0.95,
    }),
  ];

  // Layer 3 Mid-Foreground Sculpted Fronds & Monstera Leaves
  const left3Fronds = [
    buildPalmFrondPath({
      startX: 210,
      startY: 130,
      ctrl1X: 420,
      ctrl1Y: 75,
      ctrl2X: 615,
      ctrl2Y: 135,
      endX: 775,
      endY: 255,
      leafletCount: 17,
      maxLeafletLen: 84,
      droop: 20,
    }),
    buildPalmFrondPath({
      startX: 185,
      startY: 575,
      ctrl1X: 390,
      ctrl1Y: 515,
      ctrl2X: 575,
      ctrl2Y: 545,
      endX: 740,
      endY: 635,
      leafletCount: 16,
      maxLeafletLen: 80,
      droop: 18,
    }),
  ];

  const right3Fronds = [
    buildPalmFrondPath({
      startX: 1230,
      startY: 120,
      ctrl1X: 1020,
      ctrl1Y: 65,
      ctrl2X: 825,
      ctrl2Y: 125,
      endX: 665,
      endY: 245,
      leafletCount: 17,
      maxLeafletLen: 84,
      droop: 20,
    }),
    buildPalmFrondPath({
      startX: 1255,
      startY: 560,
      ctrl1X: 1050,
      ctrl1Y: 500,
      ctrl2X: 865,
      ctrl2Y: 530,
      endX: 700,
      endY: 620,
      leafletCount: 16,
      maxLeafletLen: 80,
      droop: 18,
    }),
  ];

  const left3Leaves = [
    buildTropicalLeafPath({ cx: 510, cy: 295, scale: 1.35, angleDeg: 18, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 555, cy: 385, scale: 1.15, angleDeg: -12, variant: "cordate" }),
    buildTropicalLeafPath({ cx: 470, cy: 715, scale: 1.4, angleDeg: -24, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 590, cy: 765, scale: 1.15, angleDeg: 10, variant: "lanceolate" }),
    buildTropicalLeafPath({ cx: 420, cy: 860, scale: 1.45, angleDeg: -8, variant: "monstera" }),
  ];

  const right3Leaves = [
    buildTropicalLeafPath({ cx: 930, cy: 280, scale: 1.35, angleDeg: 162, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 885, cy: 375, scale: 1.15, angleDeg: 192, variant: "cordate" }),
    buildTropicalLeafPath({ cx: 970, cy: 705, scale: 1.4, angleDeg: 204, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 850, cy: 755, scale: 1.15, angleDeg: 170, variant: "lanceolate" }),
    buildTropicalLeafPath({ cx: 1020, cy: 855, scale: 1.45, angleDeg: 188, variant: "monstera" }),
  ];

  // Layer 4 Hero Foreground Trunks, Fronds, Leaves & Vines
  const left4Fronds = [
    buildPalmFrondPath({
      startX: 115,
      startY: 65,
      ctrl1X: 350,
      ctrl1Y: 5,
      ctrl2X: 575,
      ctrl2Y: 60,
      endX: 755,
      endY: 185,
      leafletCount: 18,
      maxLeafletLen: 92,
      droop: 22,
    }),
    buildPalmFrondPath({
      startX: 90,
      startY: 760,
      ctrl1X: 325,
      ctrl1Y: 675,
      ctrl2X: 550,
      ctrl2Y: 700,
      endX: 745,
      endY: 810,
      leafletCount: 17,
      maxLeafletLen: 90,
      droop: 20,
    }),
  ];

  const right4Fronds = [
    buildPalmFrondPath({
      startX: 1325,
      startY: 75,
      ctrl1X: 1090,
      ctrl1Y: 15,
      ctrl2X: 865,
      ctrl2Y: 70,
      endX: 685,
      endY: 195,
      leafletCount: 18,
      maxLeafletLen: 92,
      droop: 22,
    }),
    buildPalmFrondPath({
      startX: 1350,
      startY: 750,
      ctrl1X: 1115,
      ctrl1Y: 665,
      ctrl2X: 890,
      ctrl2Y: 690,
      endX: 695,
      endY: 800,
      leafletCount: 17,
      maxLeafletLen: 90,
      droop: 20,
    }),
  ];

  const left4Leaves = [
    buildTropicalLeafPath({ cx: 290, cy: 235, scale: 1.55, angleDeg: 26, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 245, cy: 410, scale: 1.45, angleDeg: 6, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 335, cy: 505, scale: 1.25, angleDeg: -14, variant: "lanceolate" }),
    buildTropicalLeafPath({ cx: 260, cy: 625, scale: 1.55, angleDeg: -22, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 485, cy: 845, scale: 1.4, angleDeg: -16, variant: "monstera" }),
  ];

  const right4Leaves = [
    buildTropicalLeafPath({ cx: 1150, cy: 225, scale: 1.55, angleDeg: 154, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 1195, cy: 400, scale: 1.45, angleDeg: 174, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 1105, cy: 495, scale: 1.25, angleDeg: 194, variant: "lanceolate" }),
    buildTropicalLeafPath({ cx: 1180, cy: 615, scale: 1.55, angleDeg: 202, variant: "monstera" }),
    buildTropicalLeafPath({ cx: 955, cy: 840, scale: 1.4, angleDeg: 196, variant: "monstera" }),
  ];

  const left4Vines = [
    buildHangingVinePath({
      topX: 465,
      topY: -20,
      length: 390,
      sway: 28,
      leafPairs: 9,
      leafScale: 1.15,
    }),
    buildHangingVinePath({
      topX: 590,
      topY: -10,
      length: 280,
      sway: -22,
      leafPairs: 7,
      leafScale: 1.0,
    }),
  ];

  const right4Vines = [
    buildHangingVinePath({
      topX: 975,
      topY: -20,
      length: 405,
      sway: -28,
      leafPairs: 9,
      leafScale: 1.15,
    }),
    buildHangingVinePath({
      topX: 850,
      topY: -10,
      length: 290,
      sway: 22,
      leafPairs: 7,
      leafScale: 1.0,
    }),
  ];

  return (
    <svg
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* =================================================================
          DEPTH 0.15 — DEEPEST BACKGROUND CANOPY WALLS (#08120D)
      ================================================================= */}
      <g id="canopy-left-1" data-depth="0.15" fill="#08120D">
        <path d={leftWall1} />
        {left1Fronds.map((d, idx) => (
          <path key={`l1-frond-${idx}`} d={d} />
        ))}
        {/* Deep background bough silhouettes */}
        <path d="M -80 260 C 160 220, 420 235, 795 315 C 620 275, 380 270, -80 330 Z" />
        <path d="M -80 650 C 190 610, 460 625, 810 695 C 610 660, 350 660, -80 725 Z" />
      </g>

      <g id="canopy-right-1" data-depth="0.15" fill="#08120D">
        <path d={rightWall1} />
        {right1Fronds.map((d, idx) => (
          <path key={`r1-frond-${idx}`} d={d} />
        ))}
        {/* Deep background bough silhouettes */}
        <path d="M 1520 280 C 1280 240, 1020 255, 645 335 C 820 295, 1060 290, 1520 350 Z" />
        <path d="M 1520 635 C 1250 595, 980 610, 630 680 C 830 645, 1090 645, 1520 710 Z" />
      </g>

      {/* =================================================================
          DEPTH 0.35 — MID-DEEP JUNGLE FOLIAGE & VINES (#0B1B13)
      ================================================================= */}
      <g id="canopy-left-2" data-depth="0.35" fill="#0B1B13">
        <path d={leftWall2} />
        {left2Fronds.map((d, idx) => (
          <path key={`l2-frond-${idx}`} d={d} />
        ))}
        {left2Vines.map((d, idx) => (
          <path key={`l2-vine-${idx}`} d={d} />
        ))}
      </g>

      <g id="canopy-right-2" data-depth="0.35" fill="#0B1B13">
        <path d={rightWall2} />
        {right2Fronds.map((d, idx) => (
          <path key={`r2-frond-${idx}`} d={d} />
        ))}
        {right2Vines.map((d, idx) => (
          <path key={`r2-vine-${idx}`} d={d} />
        ))}
      </g>

      {/* =================================================================
          DEPTH 0.65 — MID-FOREGROUND GNARLED BOUGHS & TROPICAL LEAVES (#10241A)
      ================================================================= */}
      <g id="canopy-left-3" data-depth="0.65" fill="#10241A">
        {/* Gnarled secondary trunk & overarching banyan limb */}
        <path d="M -90 -60 L 310 -60 C 285 95, 255 245, 275 425 C 295 605, 345 775, 420 960 L -90 960 Z" />
        <path d="M 210 155 C 355 115, 525 130, 745 215 C 625 185, 465 170, 235 220 Z" />
        <path d="M 245 640 C 395 595, 565 615, 760 695 C 615 655, 445 645, 265 700 Z" />
        {left3Fronds.map((d, idx) => (
          <path key={`l3-frond-${idx}`} d={d} />
        ))}
        {left3Leaves.map((d, idx) => (
          <path key={`l3-leaf-${idx}`} d={d} />
        ))}
      </g>

      <g id="canopy-right-3" data-depth="0.65" fill="#10241A">
        {/* Gnarled secondary trunk & overarching banyan limb */}
        <path d="M 1530 -60 L 1130 -60 C 1155 95, 1185 245, 1165 425 C 1145 605, 1095 775, 1020 960 L 1530 960 Z" />
        <path d="M 1230 145 C 1085 105, 915 120, 695 205 C 815 175, 975 160, 1205 210 Z" />
        <path d="M 1195 625 C 1045 580, 875 600, 680 680 C 825 640, 995 630, 1175 685 Z" />
        {right3Fronds.map((d, idx) => (
          <path key={`r3-frond-${idx}`} d={d} />
        ))}
        {right3Leaves.map((d, idx) => (
          <path key={`r3-leaf-${idx}`} d={d} />
        ))}
      </g>

      {/* =================================================================
          DEPTH 0.95 — HERO FOREGROUND ANCIENT TRUNKS, FRONDS & VINES (#153022)
      ================================================================= */}
      <g id="canopy-left-4" data-depth="0.95" fill="#153022">
        {/* Ancient gnarled banyan trunk with flared root buttresses */}
        <path d="M -110 -80 L 185 -80 C 155 75, 130 220, 145 395 C 160 565, 195 725, 295 960 L -110 960 Z" />
        {/* Sweeping upper banyan bough */}
        <path d="M 110 85 C 275 15, 485 10, 725 95 C 585 55, 385 60, 145 145 Z" />
        {/* Lower tangled root bough */}
        <path d="M 135 795 C 295 735, 485 745, 715 835 C 555 790, 365 790, 175 865 Z" />
        {left4Fronds.map((d, idx) => (
          <path key={`l4-frond-${idx}`} d={d} />
        ))}
        {left4Leaves.map((d, idx) => (
          <path key={`l4-leaf-${idx}`} d={d} />
        ))}
        {left4Vines.map((d, idx) => (
          <path key={`l4-vine-${idx}`} d={d} />
        ))}
      </g>

      <g id="canopy-right-4" data-depth="0.95" fill="#153022">
        {/* Ancient gnarled banyan trunk with flared root buttresses */}
        <path d="M 1550 -80 L 1255 -80 C 1285 75, 1310 220, 1295 395 C 1280 565, 1245 725, 1145 960 L 1550 960 Z" />
        {/* Sweeping upper banyan bough */}
        <path d="M 1330 95 C 1165 25, 955 20, 715 105 C 855 65, 1055 70, 1295 155 Z" />
        {/* Lower tangled root bough */}
        <path d="M 1305 785 C 1145 725, 955 735, 725 825 C 885 780, 1075 780, 1265 855 Z" />
        {right4Fronds.map((d, idx) => (
          <path key={`r4-frond-${idx}`} d={d} />
        ))}
        {right4Leaves.map((d, idx) => (
          <path key={`r4-leaf-${idx}`} d={d} />
        ))}
        {right4Vines.map((d, idx) => (
          <path key={`r4-vine-${idx}`} d={d} />
        ))}
      </g>
    </svg>
  );
}