"use client";

import React, { useEffect, useRef } from "react";
import { createNoise2D } from "simplex-noise";

export interface VolcanoParticlesProps {
  intensityRef: React.MutableRefObject<number>;
  isActive: boolean;
}

const POOL_SIZE = 160;
const EMBER_POOL_END = 68; // 0..67: Glowing Magma Embers (#C5A059 & #D96B27)
// 68..159: Warm Volcanic Ash (#18221F) & Rising Thermal Air Motes/Wisps (#5C6B64)

// Crater anchor normalized coordinates matching BanyanVolcanoSvg summit crater
const CRATER_ORIGIN_X = 0.5;
const CRATER_ORIGIN_Y = 0.58;

// Particle kind enum values stored in Uint8Array
const KIND_EMBER_GOLD = 0; // #C5A059
const KIND_EMBER_MAGMA = 1; // #D96B27
const KIND_ASH_SPECK = 2; // #18221F (25%-55% opacity)
const KIND_AIR_WISP = 3; // #5C6B64

/**
 * Pre-renders a soft radial glow sprite for magma embers at mount time
 * so zero CanvasGradients or shadowBlur passes are allocated in the RAF loop.
 */
function createEmberGlowSprite(
  coreHex: string,
  midHex: string,
  size = 64
): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sCtx = sprite.getContext("2d");
  if (!sCtx) return sprite;

  const half = size * 0.5;
  const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, "#FFF6DC");
  grad.addColorStop(0.18, coreHex);
  grad.addColorStop(0.48, midHex);
  grad.addColorStop(1.0, "rgba(217, 107, 39, 0)");

  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, size, size);
  return sprite;
}

export function VolcanoParticles({
  intensityRef,
  isActive,
}: VolcanoParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const noise2D = createNoise2D();

    // Pre-bake luminous magma glow sprites once per mount
    const goldEmberSprite = createEmberGlowSprite(
      "rgba(197, 160, 89, 0.95)",
      "rgba(197, 160, 89, 0.34)",
      64
    );
    const magmaEmberSprite = createEmberGlowSprite(
      "rgba(217, 107, 39, 0.95)",
      "rgba(217, 107, 39, 0.32)",
      64
    );

    // Pre-allocated Structure-of-Arrays (SoA) particle pool — zero GC in RAF loop
    const active = new Uint8Array(POOL_SIZE);
    const kind = new Uint8Array(POOL_SIZE);
    const x = new Float32Array(POOL_SIZE);
    const y = new Float32Array(POOL_SIZE);
    const prevX = new Float32Array(POOL_SIZE);
    const prevY = new Float32Array(POOL_SIZE);
    const vx = new Float32Array(POOL_SIZE);
    const vy = new Float32Array(POOL_SIZE);
    const age = new Float32Array(POOL_SIZE);
    const life = new Float32Array(POOL_SIZE);
    const size = new Float32Array(POOL_SIZE);
    const baseAlpha = new Float32Array(POOL_SIZE);
    const seed = new Float32Array(POOL_SIZE);

    let viewWidth = 0;
    let viewHeight = 0;
    let dpr = 1;

    const syncCanvasSize = () => {
      const parent = canvas.parentElement;
      const rect = parent
        ? parent.getBoundingClientRect()
        : canvas.getBoundingClientRect();

      viewWidth = Math.max(1, rect.width || window.innerWidth);
      viewHeight = Math.max(1, rect.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(viewWidth * dpr);
      canvas.height = Math.round(viewHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncCanvasSize())
        : null;

    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener("resize", syncCanvasSize, { passive: true });

    let emberSpawnAccumulator = 0;
    let airSpawnAccumulator = 0;
    let elapsedTime = 0;
    let lastTimestamp = performance.now();

    const spawnEmber = (intensity: number) => {
      for (let i = 0; i < EMBER_POOL_END; i++) {
        if (active[i] === 0) {
          active[i] = 1;
          kind[i] = Math.random() < 0.56 ? KIND_EMBER_GOLD : KIND_EMBER_MAGMA;

          // Crater rim mouth spread
          const rimSpread = Math.min(34, viewWidth * 0.024);
          const spawnX =
            viewWidth * CRATER_ORIGIN_X + (Math.random() * 2 - 1) * rimSpread;
          const spawnY =
            viewHeight * CRATER_ORIGIN_Y + (Math.random() * 2 - 1) * 4;

          x[i] = spawnX;
          y[i] = spawnY;
          prevX[i] = spawnX;
          prevY[i] = spawnY;

          // Upward eruption cone (-PI/2 ± radial spread) scaled by intensity
          const spreadAngle = (Math.random() * 2 - 1) * (0.34 + intensity * 0.24);
          const launchAngle = -Math.PI * 0.5 + spreadAngle;
          const speedScale = 0.44 + intensity * 0.78;
          const launchSpeed = (165 + Math.random() * 215) * speedScale;

          vx[i] = Math.cos(launchAngle) * launchSpeed;
          vy[i] = Math.sin(launchAngle) * launchSpeed;

          age[i] = 0;
          life[i] = 1.5 + Math.random() * 1.9;
          size[i] = 2.0 + Math.random() * 3.2;
          baseAlpha[i] = 0.68 + Math.random() * 0.32;
          seed[i] = Math.random() * 100;
          return;
        }
      }
    };

    const spawnAshOrAirMote = (intensity: number) => {
      for (let i = EMBER_POOL_END; i < POOL_SIZE; i++) {
        if (active[i] === 0) {
          active[i] = 1;
          const isWisp = Math.random() < 0.44;
          kind[i] = isWisp ? KIND_AIR_WISP : KIND_ASH_SPECK;

          // 45% originate near the volcanic thermal column; 55% rise across the viewport
          // so floating partner cards appear suspended in warm updrafts.
          const fromCraterPlume = Math.random() < 0.45;
          let spawnX: number;
          let spawnY: number;

          if (fromCraterPlume) {
            const plumeWidth = Math.min(140, viewWidth * 0.12);
            spawnX =
              viewWidth * CRATER_ORIGIN_X +
              (Math.random() * 2 - 1) * plumeWidth;
            spawnY =
              viewHeight * CRATER_ORIGIN_Y + (Math.random() * 2 - 1) * 18;
          } else {
            spawnX = viewWidth * (0.08 + Math.random() * 0.84);
            spawnY = viewHeight * (0.48 + Math.random() * 0.5);
          }

          x[i] = spawnX;
          y[i] = spawnY;
          prevX[i] = spawnX;
          prevY[i] = spawnY;

          const thermalBoost = 0.55 + intensity * 0.65;
          vx[i] = (Math.random() * 2 - 1) * 24;
          vy[i] = -(28 + Math.random() * 58) * thermalBoost;

          age[i] = 0;
          life[i] = 2.8 + Math.random() * 3.4;
          size[i] = isWisp
            ? 0.9 + Math.random() * 0.9
            : 1.1 + Math.random() * 2.1;
          // #18221F ash motes strictly between 25% and 55% opacity; #5C6B64 wisps subtle
          baseAlpha[i] = isWisp
            ? 0.22 + Math.random() * 0.24
            : 0.25 + Math.random() * 0.3;
          seed[i] = Math.random() * 100;
          return;
        }
      }
    };

    const eps = 0.015;
    const invTwoEps = 1 / (2 * eps);

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTimestamp) * 0.001, 0.05);
      lastTimestamp = now;
      elapsedTime += dt;

      const rawIntensity = intensityRef.current;
      const intensity =
        rawIntensity <= 0 ? 0 : rawIntensity >= 1 ? 1 : rawIntensity;

      // Dynamic spawn rates driven by eruption intensity
      if (intensity > 0.015) {
        const emberRate = 3 + intensity * 46; // particles / sec
        const airRate = 6 + intensity * 42; // particles / sec

        emberSpawnAccumulator += emberRate * dt;
        while (emberSpawnAccumulator >= 1) {
          spawnEmber(intensity);
          emberSpawnAccumulator -= 1;
        }

        airSpawnAccumulator += airRate * dt;
        while (airSpawnAccumulator >= 1) {
          spawnAshOrAirMote(intensity);
          airSpawnAccumulator -= 1;
        }
      }

      ctx.clearRect(0, 0, viewWidth, viewHeight);

      const emberDrag = Math.pow(0.42, dt);
      const airDrag = Math.pow(0.76, dt);
      const glowScale = 0.58 + intensity * 0.68;
      const emberAlphaBoost = 0.55 + intensity * 0.45;
      const curlStrength = 34 + intensity * 52;

      for (let i = 0; i < POOL_SIZE; i++) {
        if (active[i] === 0) continue;

        age[i] += dt;
        if (age[i] >= life[i]) {
          active[i] = 0;
          continue;
        }

        const pKind = kind[i];
        const lifeRatio = age[i] / life[i];

        // Smooth fade-in (first 12%) and fade-out (last 35%)
        const fadeIn = lifeRatio < 0.12 ? lifeRatio / 0.12 : 1;
        const fadeOut =
          lifeRatio > 0.65 ? 1 - (lifeRatio - 0.65) / 0.35 : 1;
        const envelope = fadeIn * fadeOut;

        prevX[i] = x[i];
        prevY[i] = y[i];

        // Divergence-free 2D curl turbulence field
        const nx = x[i] * 0.0024 + seed[i] * 0.11;
        const ny = y[i] * 0.0024 - elapsedTime * 0.16;

        const nUp = noise2D(nx, ny + eps);
        const nDown = noise2D(nx, ny - eps);
        const nRight = noise2D(nx + eps, ny);
        const nLeft = noise2D(nx - eps, ny);

        const curlX = (nUp - nDown) * invTwoEps;
        const curlY = -(nRight - nLeft) * invTwoEps;

        if (pKind === KIND_EMBER_GOLD || pKind === KIND_EMBER_MAGMA) {
          // Natural aerodynamic deceleration + gentle gravity + curl turbulence drift
          vx[i] = vx[i] * emberDrag + curlX * curlStrength * 1.45 * dt;
          vy[i] =
            vy[i] * emberDrag +
            (46 + curlY * curlStrength * 0.95 - intensity * 18) * dt;

          x[i] += vx[i] * dt;
          y[i] += vy[i] * dt;

          // Cull offscreen embers
          if (
            y[i] < -40 ||
            y[i] > viewHeight + 40 ||
            x[i] < -40 ||
            x[i] > viewWidth + 40
          ) {
            active[i] = 0;
            continue;
          }

          // Subtle organic thermal flicker
          const flicker =
            0.84 + 0.16 * Math.sin(elapsedTime * 11 + seed[i] * 6.28);
          const alpha = Math.min(
            1,
            baseAlpha[i] * envelope * emberAlphaBoost * flicker
          );

          if (alpha > 0.01) {
            const drawRadius = size[i] * 4.4 * glowScale;
            const sprite =
              pKind === KIND_EMBER_GOLD ? goldEmberSprite : magmaEmberSprite;

            ctx.globalAlpha = alpha;
            ctx.drawImage(
              sprite,
              x[i] - drawRadius,
              y[i] - drawRadius,
              drawRadius * 2,
              drawRadius * 2
            );
          }
        } else {
          // Volcanic ash specks & rising thermal air wisps
          const thermalUpdraft = -(26 + intensity * 38);
          vx[i] = vx[i] * airDrag + curlX * curlStrength * 1.15 * dt;
          vy[i] =
            vy[i] * airDrag +
            (thermalUpdraft + curlY * curlStrength * 0.75) * dt;

          x[i] += vx[i] * dt;
          y[i] += vy[i] * dt;

          if (
            y[i] < -32 ||
            y[i] > viewHeight + 32 ||
            x[i] < -32 ||
            x[i] > viewWidth + 32
          ) {
            active[i] = 0;
            continue;
          }

          const alpha = baseAlpha[i] * envelope * (0.45 + intensity * 0.55);
          if (alpha <= 0.008) continue;

          ctx.globalAlpha = alpha;

          if (pKind === KIND_ASH_SPECK) {
            // Fine dark archival ink volcanic ash speck (#18221F)
            ctx.fillStyle = "#18221F";
            ctx.beginPath();
            ctx.arc(x[i], y[i], size[i], 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Delicate rising thermal air-stream wisp (#5C6B64)
            const dx = x[i] - prevX[i];
            const dy = y[i] - prevY[i];
            const tailX = x[i] - dx * 5.5;
            const tailY = y[i] - dy * 5.5;

            ctx.strokeStyle = "#5C6B64";
            ctx.lineWidth = size[i];
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(x[i], y[i]);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      rafIdRef.current = requestAnimationFrame(renderFrame);
    };

    lastTimestamp = performance.now();
    rafIdRef.current = requestAnimationFrame(renderFrame);

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [isActive, intensityRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}