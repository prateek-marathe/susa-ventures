"use client";

import React, { useEffect, useRef } from "react";
import { createNoise2D } from "simplex-noise";

export interface VolcanoParticlesProps {
  intensityRef: React.MutableRefObject<number>;
  isActive: boolean;
}

const DASH_COUNT = 26;
const DOT_COUNT = 48;

export function VolcanoParticles({
  intensityRef,
  isActive,
}: VolcanoParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!isActive) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const noise2D = createNoise2D();

    // =========================================================================
    // 1. RESPONSIVE CANVAS SIZING (DPR CAPPED AT 2)
    // =========================================================================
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

    // =========================================================================
    // 2. PRE-ALLOCATED TYPED ARRAYS (ZERO GC ALLOCATIONS IN RAF LOOP)
    // =========================================================================

    // 26 Small Short Wind Dashes (10px–22px, 1px strokes, vy: -0.45 to -1.1)
    const dashY = new Float32Array(DASH_COUNT);
    const dashVy = new Float32Array(DASH_COUNT);
    const dashLength = new Float32Array(DASH_COUNT);
    const dashPhase = new Float32Array(DASH_COUNT);
    const dashSwirlSpeed = new Float32Array(DASH_COUNT);
    const dashRadialRatio = new Float32Array(DASH_COUNT);
    const dashSeed = new Float32Array(DASH_COUNT);
    const dashFadeOffset = new Float32Array(DASH_COUNT);

    for (let i = 0; i < DASH_COUNT; i++) {
      dashY[i] = Math.random() * viewHeight;
      // Upward speed in [-0.45, -1.1] px per 60fps frame
      dashVy[i] = -(0.45 + Math.random() * 0.65);
      // Micro-line length between 10px and 22px
      dashLength[i] = 10 + Math.random() * 12;
      dashPhase[i] = Math.random() * Math.PI * 2;
      dashSwirlSpeed[i] =
        (0.008 + Math.random() * 0.012) * (i % 2 === 0 ? 1 : -1);
      dashRadialRatio[i] = 0.18 + Math.random() * 0.78;
      dashSeed[i] = Math.random() * 100;
      dashFadeOffset[i] = Math.random() * Math.PI * 2;
    }

    // 48 Sparse Air Dots (1.2px–2.2px diameter -> 0.6px–1.1px radius)
    const dotY = new Float32Array(DOT_COUNT);
    const dotVy = new Float32Array(DOT_COUNT);
    const dotRadius = new Float32Array(DOT_COUNT);
    const dotPhase = new Float32Array(DOT_COUNT);
    const dotSwirlSpeed = new Float32Array(DOT_COUNT);
    const dotRadialRatio = new Float32Array(DOT_COUNT);
    const dotSeed = new Float32Array(DOT_COUNT);
    const dotFadeOffset = new Float32Array(DOT_COUNT);
    const dotIsGold = new Uint8Array(DOT_COUNT);

    for (let i = 0; i < DOT_COUNT; i++) {
      dotY[i] = Math.random() * viewHeight;
      dotVy[i] = -(0.38 + Math.random() * 0.62);
      // Crisp 1.2px–2.2px diameter => radius 0.6px–1.1px
      dotRadius[i] = 0.6 + Math.random() * 0.5;
      dotPhase[i] = Math.random() * Math.PI * 2;
      dotSwirlSpeed[i] =
        (0.01 + Math.random() * 0.014) * (i % 3 === 0 ? -1 : 1);
      dotRadialRatio[i] = 0.12 + Math.random() * 0.85;
      dotSeed[i] = Math.random() * 100;
      dotFadeOffset[i] = Math.random() * Math.PI * 2;
      // Occasional warm gold (#C5A059) dot among mist-white (#EAEFE9) dots
      dotIsGold[i] = i % 5 === 0 ? 1 : 0;
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncCanvasSize())
        : null;

    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener("resize", syncCanvasSize, { passive: true });

    // =========================================================================
    // 3. MINIMAL UPWARD VORTEX ANIMATION LOOP
    // =========================================================================
    let elapsedTime = 0;
    let smoothedIntensity = Math.max(0, Math.min(1, intensityRef.current));
    let lastTimestamp = performance.now();

    // Helper computing funnel X position at height y so dashes can derive
    // exact tangent tilt along their rising noise2D + swirl path.
    const computeFunnelX = (
      y: number,
      phase: number,
      radialRatio: number,
      seed: number,
      time: number,
      centerX: number,
      minHalfW: number,
      spreadHalfW: number
    ): number => {
      const uRaw = 1 - y / Math.max(viewHeight, 1);
      const u = uRaw < 0 ? 0 : uRaw > 1 ? 1 : uRaw;
      const funnelHalfW = minHalfW + spreadHalfW * Math.pow(u, 1.18);

      const swirlX = Math.sin(phase) * funnelHalfW * radialRatio;
      const noiseX =
        noise2D(seed, y * 0.0032 + time * 0.24) * (10 + 18 * u);

      return centerX + swirlX + noiseX;
    };

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTimestamp) * 0.001, 0.05);
      lastTimestamp = now;

      const frameScale = dt * 60;

      const rawIntensity = intensityRef.current;
      const targetIntensity =
        rawIntensity <= 0 ? 0 : rawIntensity >= 1 ? 1 : rawIntensity;

      const lerpFactor = 1 - Math.pow(0.002, dt);
      smoothedIntensity += (targetIntensity - smoothedIntensity) * lerpFactor;

      // Scale upward velocity smoothly via intensityRef.current
      const velocityScale = 0.4 + 0.6 * smoothedIntensity;
      elapsedTime += dt * velocityScale;

      ctx.clearRect(0, 0, viewWidth, viewHeight);

      if (smoothedIntensity > 0.004) {
        const centerX = viewWidth * 0.5;
        // Gentle funnel widening softly from narrow bottom to open top
        const minHalfW = Math.max(46, Math.min(viewWidth * 0.075, 92));
        const maxHalfW = Math.min(viewWidth * 0.29, 360);
        const spreadHalfW = Math.max(24, maxHalfW - minHalfW);

        // ---------------------------------------------------------------------
        // A. SMALL SHORT WIND DASHES (26 MICRO-LINES, 10px–22px, 1px STROKES)
        // ---------------------------------------------------------------------
        ctx.lineWidth = 1;
        ctx.lineCap = "round";

        for (let i = 0; i < DASH_COUNT; i++) {
          const stepY = dashVy[i] * frameScale * velocityScale;
          const stepPhase = dashSwirlSpeed[i] * frameScale * velocityScale;

          const prevY = dashY[i];
          const prevPhase = dashPhase[i];
          const prevX = computeFunnelX(
            prevY,
            prevPhase,
            dashRadialRatio[i],
            dashSeed[i],
            elapsedTime - dt * velocityScale,
            centerX,
            minHalfW,
            spreadHalfW
          );

          let nextY = prevY + stepY;
          let nextPhase = prevPhase + stepPhase;

          if (nextY < -28) {
            nextY = viewHeight + 14 + Math.random() * 20;
            nextPhase = Math.random() * Math.PI * 2;
            dashY[i] = nextY;
            dashPhase[i] = nextPhase;
            continue;
          }

          dashY[i] = nextY;
          dashPhase[i] = nextPhase;

          const nextX = computeFunnelX(
            nextY,
            nextPhase,
            dashRadialRatio[i],
            dashSeed[i],
            elapsedTime,
            centerX,
            minHalfW,
            spreadHalfW
          );

          // Soft vertical entrance/exit fade + gentle breathing fade
          const uRaw = 1 - nextY / Math.max(viewHeight, 1);
          const u = uRaw < 0 ? 0 : uRaw > 1 ? 1 : uRaw;
          const verticalEnvelope = Math.sin(u * Math.PI);
          const breathFade =
            0.55 + 0.45 * Math.sin(elapsedTime * 1.15 + dashFadeOffset[i]);

          const alpha =
            0.16 * smoothedIntensity * verticalEnvelope * breathFade;

          if (alpha <= 0.004) continue;

          // Tangent tilt along the gentle noise2D + swirl upward path
          const dx = nextX - prevX;
          const dy = nextY - prevY;
          const angle = Math.atan2(dy, dx);
          const halfLen = dashLength[i] * 0.5;
          const cosA = Math.cos(angle) * halfLen;
          const sinA = Math.sin(angle) * halfLen;

          ctx.strokeStyle = `rgba(234, 239, 233, ${alpha.toFixed(4)})`;
          ctx.beginPath();
          ctx.moveTo(nextX - cosA, nextY - sinA);
          ctx.lineTo(nextX + cosA, nextY + sinA);
          ctx.stroke();
        }

        // ---------------------------------------------------------------------
        // B. SPARSE AIR DOTS (48 SMALL 1.2px–2.2px DOTS WITH HORIZONTAL SWIRL)
        // ---------------------------------------------------------------------
        for (let i = 0; i < DOT_COUNT; i++) {
          let nextY = dotY[i] + dotVy[i] * frameScale * velocityScale;
          let nextPhase =
            dotPhase[i] + dotSwirlSpeed[i] * frameScale * velocityScale;

          if (nextY < -16) {
            nextY = viewHeight + 10 + Math.random() * 18;
            nextPhase = Math.random() * Math.PI * 2;
          }

          dotY[i] = nextY;
          dotPhase[i] = nextPhase;

          const uRaw = 1 - nextY / Math.max(viewHeight, 1);
          const u = uRaw < 0 ? 0 : uRaw > 1 ? 1 : uRaw;
          const verticalEnvelope = Math.sin(u * Math.PI);
          const breathFade =
            0.6 + 0.4 * Math.sin(elapsedTime * 1.05 + dotFadeOffset[i]);

          const isGold = dotIsGold[i] === 1;
          const baseOpacity = isGold ? 0.25 : 0.28;
          const alpha =
            baseOpacity * smoothedIntensity * verticalEnvelope * breathFade;

          if (alpha <= 0.004) continue;

          const xPos = computeFunnelX(
            nextY,
            nextPhase,
            dotRadialRatio[i],
            dotSeed[i],
            elapsedTime,
            centerX,
            minHalfW,
            spreadHalfW
          );

          ctx.fillStyle = isGold
            ? `rgba(197, 160, 89, ${alpha.toFixed(4)})`
            : `rgba(234, 239, 233, ${alpha.toFixed(4)})`;

          ctx.beginPath();
          ctx.arc(xPos, nextY, dotRadius[i], 0, Math.PI * 2);
          ctx.fill();
        }
      }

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