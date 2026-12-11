"use client";

import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { useEffect, useRef } from "react";
import type { LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function ScrollTriggerBridge({ lenisRef }: { lenisRef: React.RefObject<LenisRef | null> }) {
  useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(update);
    };
  }, [lenisRef]);

  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef | null>(null);

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{ lerp: 0.085, duration: 1.35, syncTouch: true }}
      autoRaf={false}
    >
      <ScrollTriggerBridge lenisRef={lenisRef} />
      {children}
    </ReactLenis>
  );
}