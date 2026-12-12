"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Curtains, Plane, Vec2 } from "curtainsjs";

export interface WebGLPartnerCardProps {
  name: string;
  role: string;
  focus: string;
  notable: string;
  href: string;
  platformLabel: string;
  scrollVelocityRef: React.MutableRefObject<number>;
  index?: string;
  className?: string;
}

interface PartnerCurtainsContextValue {
  curtains: Curtains | null;
  isSupported: boolean;
}

const PartnerCurtainsContext =
  createContext<PartnerCurtainsContextValue | null>(null);

// ============================================================================
// CUSTOM GLSL SHADERS
// ============================================================================

const VERTEX_SHADER = /* glsl */ `
  precision mediump float;

  attribute vec3 aVertexPosition;
  attribute vec2 aTextureCoord;

  uniform mat4 uMVMatrix;
  uniform mat4 uPMatrix;
  uniform mat4 uCardTextureMatrix;

  uniform float uTime;
  uniform float uScrollVelocity;
  uniform float uHover;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  varying vec3 vVertexPosition;
  varying vec2 vTextureCoord;
  varying float vRippleElevation;

  void main() {
    vec3 pos = aVertexPosition;

    // 1. Subtle scroll-driven wind/heat wave displacing Z and Y
    float vel = clamp(uScrollVelocity, -3.5, 3.5);
    float absVel = abs(vel);
    float primaryWave = sin(aVertexPosition.x * 3.0 + uTime * 3.0);
    float secondaryCross = cos(aVertexPosition.y * 2.2 + uTime * 2.1);

    pos.z += primaryWave * secondaryCross * 0.042 * absVel;
    pos.y += primaryWave * 0.016 * vel;

    // 2. Localized radial bulge around uMouse as uHover lerps 0.0 -> 1.0
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    float dist = distance(aVertexPosition.xy * aspect, uMouse * aspect);
    float falloff = smoothstep(0.68, 0.0, dist);
    float crestWave = sin(dist * 14.0 - uTime * 4.8) * 0.25 + 0.75;
    float bulge = falloff * crestWave * uHover;

    pos.z += bulge * 0.085;
    pos.y += (aVertexPosition.y - uMouse.y) * falloff * 0.012 * uHover;

    vRippleElevation = bulge;
    vVertexPosition = pos;
    vTextureCoord = (uCardTextureMatrix * vec4(aTextureCoord, 0.0, 1.0)).xy;

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  varying vec3 vVertexPosition;
  varying vec2 vTextureCoord;
  varying float vRippleElevation;

  uniform sampler2D uCardTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uOpacity;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  void main() {
    vec2 uv = vTextureCoord;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);

    // Map plane-space uMouse [-1, 1] into UV-space [0, 1]
    vec2 mouseUv = uMouse * 0.5 + 0.5;
    vec2 delta = uv - mouseUv;
    float dist = length(delta * aspect);

    // Localized liquid UV ripple near uMouse on hover
    float influence = smoothstep(0.56, 0.0, dist) * uHover;
    float wavePhase = dist * 24.0 - uTime * 5.2;
    float ripple = sin(wavePhase) * influence;

    vec2 dir = dist > 0.0001 ? normalize(delta) : vec2(0.0);
    vec2 displacedUv = uv + dir * ripple * 0.0085;

    // Subtle chromatic dispersion along the liquid ripple crest
    float chroma = influence * (0.0024 + max(0.0, sin(wavePhase)) * 0.0022);
    vec2 uvR = clamp(displacedUv + dir * chroma, 0.001, 0.999);
    vec2 uvG = clamp(displacedUv, 0.001, 0.999);
    vec2 uvB = clamp(displacedUv - dir * chroma, 0.001, 0.999);

    float r = texture2D(uCardTexture, uvR).r;
    float g = texture2D(uCardTexture, uvG).g;
    float b = texture2D(uCardTexture, uvB).b;
    float a = texture2D(uCardTexture, uvG).a;

    vec3 color = vec3(r, g, b);

    // Warm #C5A059 (rgb: 0.7725, 0.6275, 0.3490) golden sheen along ripple crest
    vec3 goldSheen = vec3(0.7725, 0.6275, 0.3490);
    float crest = pow(max(0.0, sin(wavePhase)), 2.5) * influence;
    float sheenMix = clamp(crest * 0.32 + vRippleElevation * 0.16, 0.0, 0.42);
    color = mix(color, goldSheen, sheenMix);

    gl_FragColor = vec4(color, a * uOpacity);
  }
`;

// ============================================================================
// SINGLETON CURTAINS INSTANCE MANAGER
// Ensures a single shared WebGL context and fixed host container across all
// partner cards—whether wrapped in <PartnerCurtainsProvider> or used directly.
// ============================================================================

type CurtainsListener = (curtains: Curtains | null, supported: boolean) => void;

let sharedCurtains: Curtains | null = null;
let sharedHostElement: HTMLDivElement | null = null;
let sharedSupported = true;
let subscriberCount = 0;
const listeners = new Set<CurtainsListener>();

function notifySubscribers() {
  listeners.forEach((listener) => listener(sharedCurtains, sharedSupported));
}

function acquireSharedCurtains(listener: CurtainsListener): () => void {
  listeners.add(listener);
  subscriberCount += 1;

  if (!sharedCurtains && sharedSupported && typeof window !== "undefined") {
    try {
      const host = document.createElement("div");
      host.setAttribute("data-susa-curtains-host", "true");
      host.setAttribute("aria-hidden", "true");
      host.style.position = "fixed";
      host.style.inset = "0";
      host.style.pointerEvents = "none";
      host.style.zIndex = "25";
      host.style.overflow = "hidden";
      document.body.appendChild(host);
      sharedHostElement = host;

      const instance = new Curtains({
        container: host,
        watchScroll: false,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        premultipliedAlpha: true,
        antialias: true,
        production: true,
      });

      instance.onError(() => {
        sharedSupported = false;
        if (sharedCurtains) {
          try {
            sharedCurtains.dispose();
          } catch {
            // Ignore disposal errors after context error
          }
          sharedCurtains = null;
        }
        if (sharedHostElement && sharedHostElement.parentNode) {
          sharedHostElement.parentNode.removeChild(sharedHostElement);
          sharedHostElement = null;
        }
        notifySubscribers();
      });

      instance.onContextLost(() => {
        sharedSupported = false;
        notifySubscribers();
      });

      sharedCurtains = instance;
    } catch {
      sharedSupported = false;
      if (sharedHostElement && sharedHostElement.parentNode) {
        sharedHostElement.parentNode.removeChild(sharedHostElement);
        sharedHostElement = null;
      }
    }
  }

  // Immediately emit current state to the newly subscribed component
  listener(sharedCurtains, sharedSupported);

  return () => {
    listeners.delete(listener);
    subscriberCount = Math.max(0, subscriberCount - 1);

    if (subscriberCount === 0 && sharedCurtains) {
      try {
        sharedCurtains.dispose();
      } catch {
        // Safe cleanup
      }
      sharedCurtains = null;

      if (sharedHostElement && sharedHostElement.parentNode) {
        sharedHostElement.parentNode.removeChild(sharedHostElement);
      }
      sharedHostElement = null;
    }
  };
}

export function PartnerCurtainsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<PartnerCurtainsContextValue>({
    curtains: null,
    isSupported: true,
  });

  useEffect(() => {
    return acquireSharedCurtains((curtains, isSupported) => {
      setState({ curtains, isSupported });
    });
  }, []);

  return (
    <PartnerCurtainsContext.Provider value={state}>
      {children}
    </PartnerCurtainsContext.Provider>
  );
}

// ============================================================================
// 2X RETINA OFFSCREEN CANVAS PAINTER
// Renders Susa's archival light card aesthetic onto <canvas data-sampler="uCardTexture">
// ============================================================================

function resolveFontFamilies(): { serif: string; mono: string } {
  if (typeof window === "undefined") {
    return {
      serif: '"EB Garamond", Georgia, serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
    };
  }

  const rootStyles = getComputedStyle(document.documentElement);
  const bodyStyles = getComputedStyle(document.body);

  const serifVar =
    rootStyles.getPropertyValue("--font-serif").trim() ||
    bodyStyles.getPropertyValue("--font-serif").trim() ||
    rootStyles.getPropertyValue("--font-eb-garamond").trim() ||
    bodyStyles.getPropertyValue("--font-eb-garamond").trim();
  const monoVar =
    rootStyles.getPropertyValue("--font-mono").trim() ||
    bodyStyles.getPropertyValue("--font-mono").trim() ||
    rootStyles.getPropertyValue("--font-jetbrains-mono").trim() ||
    bodyStyles.getPropertyValue("--font-jetbrains-mono").trim();

  return {
    serif: serifVar
      ? `${serifVar}, "EB Garamond", Georgia, serif`
      : '"EB Garamond", Georgia, serif',
    mono: monoVar
      ? `${monoVar}, "JetBrains Mono", ui-monospace, monospace`
      : '"JetBrains Mono", ui-monospace, monospace',
  };
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function paintArchivalPartnerCard(
  canvas: HTMLCanvasElement,
  widthCss: number,
  heightCss: number,
  data: {
    name: string;
    role: string;
    focus: string;
    notable: string;
    platformLabel: string;
    index: string;
  }
) {
  const w = Math.max(260, Math.round(widthCss));
  const h = Math.max(330, Math.round(heightCss));
  const dpr = 2; // 2x retina resolution

  canvas.width = w * dpr;
  canvas.height = h * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);

  const fonts = resolveFontFamilies();
  const padX = Math.round(w * 0.082);
  const innerW = w - padX * 2;

  // 1. Warm Archival Paper Gradient Fill (#F0F1EC -> #E7E9E1)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, "#F0F1EC");
  bgGrad.addColorStop(1, "#E7E9E1");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle deterministic paper fiber speckles for tactile archival warmth
  ctx.fillStyle = "rgba(24, 34, 31, 0.024)";
  for (let i = 0; i < 95; i++) {
    const sx = ((i * 73 + 19) % (w - 16)) + 8;
    const sy = ((i * 137 + 31) % (h - 16)) + 8;
    ctx.fillRect(sx, sy, 1.2, 1.2);
  }

  // 2. Outer 1px #18221F Hairline Border
  ctx.strokeStyle = "#18221F";
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

  // Subtle inner archival hairline frame
  ctx.strokeStyle = "rgba(24, 34, 31, 0.12)";
  ctx.lineWidth = 1;
  ctx.strokeRect(8.5, 8.5, w - 17, h - 17);

  // 3. Subtle #C5A059 Corner Index Mark (Top-Left L-Bracket + Gold Index)
  ctx.strokeStyle = "#C5A059";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(8.5, 24);
  ctx.lineTo(8.5, 8.5);
  ctx.lineTo(24, 8.5);
  ctx.stroke();

  // Top-right subtle #C5A059 corner tick
  ctx.beginPath();
  ctx.moveTo(w - 24, 8.5);
  ctx.lineTo(w - 8.5, 8.5);
  ctx.lineTo(w - 8.5, 24);
  ctx.stroke();

  let cursorY = Math.round(h * 0.095);

  // Gold diamond + index number
  ctx.save();
  ctx.translate(padX + 4, cursorY - 3.5);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#C5A059";
  ctx.fillRect(-2.5, -2.5, 5, 5);
  ctx.restore();

  ctx.font = `500 10px ${fonts.mono}`;
  ctx.fillStyle = "#C5A059";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(data.index.toUpperCase(), padX + 14, cursorY);

  // Role tag aligned right on the header row
  ctx.font = `500 9.5px ${fonts.mono}`;
  ctx.fillStyle = "rgba(24, 34, 31, 0.68)";
  const roleUpper = data.role.toUpperCase();
  const roleWidth = ctx.measureText(roleUpper).width;
  ctx.fillText(roleUpper, w - padX - roleWidth, cursorY);

  // 4. Partner Name in EB Garamond
  cursorY += Math.round(h * 0.115);
  const nameFontSize = Math.max(24, Math.min(33, Math.round(w * 0.096)));
  ctx.font = `400 ${nameFontSize}px ${fonts.serif}`;
  ctx.fillStyle = "#18221F";

  const nameLines = wrapCanvasText(ctx, data.name, innerW);
  nameLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, padX, cursorY + idx * (nameFontSize * 1.12));
  });

  cursorY +=
    Math.max(1, Math.min(2, nameLines.length)) * (nameFontSize * 1.12) + 8;

  // Signature #C5A059 gold accent rule under partner name
  ctx.fillStyle = "#C5A059";
  ctx.fillRect(padX, cursorY, 34, 1.5);

  // 5. Focus Tags in JetBrains Mono
  cursorY += Math.round(h * 0.08);
  ctx.font = `500 9px ${fonts.mono}`;
  ctx.fillStyle = "rgba(24, 34, 31, 0.52)";
  ctx.fillText("FOCUS", padX, cursorY);

  cursorY += 16;
  const focusTokens = data.focus
    .split(/[·•,|/]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  ctx.font = `400 10px ${fonts.mono}`;
  let tagX = padX;
  const tagHeight = 20;
  const tagGapX = 6;
  const tagGapY = 6;
  const maxTagY = h - 108;

  for (const token of focusTokens) {
    const label = token.toUpperCase();
    const textW = ctx.measureText(label).width;
    const pillW = Math.min(innerW, textW + 14);

    if (tagX + pillW > w - padX && tagX > padX) {
      tagX = padX;
      cursorY += tagHeight + tagGapY;
    }
    if (cursorY > maxTagY) break;

    ctx.fillStyle = "rgba(24, 34, 31, 0.04)";
    ctx.fillRect(tagX, cursorY - 13, pillW, tagHeight);

    ctx.strokeStyle = "rgba(24, 34, 31, 0.24)";
    ctx.lineWidth = 1;
    ctx.strokeRect(tagX + 0.5, cursorY - 12.5, pillW - 1, tagHeight - 1);

    ctx.fillStyle = "#18221F";
    ctx.fillText(label, tagX + 7, cursorY, Math.max(10, pillW - 14));

    tagX += pillW + tagGapX;
  }

  // 6. Notable Portfolio Backings
  const notableSectionY = Math.max(cursorY + 34, Math.round(h * 0.67));
  if (notableSectionY < h - 54) {
    ctx.font = `500 9px ${fonts.mono}`;
    ctx.fillStyle = "rgba(24, 34, 31, 0.52)";
    ctx.fillText("NOTABLE", padX, notableSectionY);

    ctx.font = `400 13.5px ${fonts.serif}`;
    ctx.fillStyle = "rgba(24, 34, 31, 0.88)";
    const notableLines = wrapCanvasText(ctx, data.notable, innerW);
    notableLines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, padX, notableSectionY + 17 + idx * 17);
    });
  }

  // 7. Bottom External Link Bar
  const footerLineY = h - 42;
  ctx.strokeStyle = "rgba(24, 34, 31, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, footerLineY);
  ctx.lineTo(w - padX, footerLineY);
  ctx.stroke();

  const footerTextY = h - 18;
  ctx.font = `500 10.5px ${fonts.mono}`;
  ctx.fillStyle = "#18221F";
  ctx.fillText(data.platformLabel, padX, footerTextY);

  // External link indicator icon (↗) in bottom-right
  const arrowBoxSize = 18;
  const arrowBoxX = w - padX - arrowBoxSize;
  const arrowBoxY = footerTextY - 13;

  ctx.strokeStyle = "rgba(24, 34, 31, 0.35)";
  ctx.lineWidth = 1;
  ctx.strokeRect(
    arrowBoxX + 0.5,
    arrowBoxY + 0.5,
    arrowBoxSize - 1,
    arrowBoxSize - 1
  );

  // Diagonal northeast arrow vector
  ctx.strokeStyle = "#18221F";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(arrowBoxX + 5.5, arrowBoxY + 12.5);
  ctx.lineTo(arrowBoxX + 12.5, arrowBoxY + 5.5);
  ctx.moveTo(arrowBoxX + 7, arrowBoxY + 5.5);
  ctx.lineTo(arrowBoxX + 12.5, arrowBoxY + 5.5);
  ctx.lineTo(arrowBoxX + 12.5, arrowBoxY + 11);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// <WebGLPartnerCard> COMPONENT
// ============================================================================

export function WebGLPartnerCard({
  name,
  role,
  focus,
  notable,
  href,
  platformLabel,
  scrollVelocityRef,
  index = "01",
  className = "",
}: WebGLPartnerCardProps) {
  const uniqueId = useId();
  const contextValue = useContext(PartnerCurtainsContext);

  const planeWrapperRef = useRef<HTMLDivElement | null>(null);
  const textureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const planeRef = useRef<Plane | null>(null);

  const [managedCurtains, setManagedCurtains] = useState<{
    curtains: Curtains | null;
    isSupported: boolean;
  }>({ curtains: null, isSupported: true });

  const [isPlaneActive, setIsPlaneActive] = useState(false);

  // Mutable hover & mouse state updated smoothly inside plane.onRender
  const interactionRef = useRef({
    targetHover: 0,
    currentHover: 0,
    targetMouseX: 0,
    targetMouseY: 0,
    currentMouseX: 0,
    currentMouseY: 0,
    smoothedVelocity: 0,
  });

  // Subscribe to singleton Curtains instance if no ancestor Provider was used
  useEffect(() => {
    if (contextValue !== null) return;
    return acquireSharedCurtains((curtains, isSupported) => {
      setManagedCurtains({ curtains, isSupported });
    });
  }, [contextValue]);

  const curtains = contextValue ? contextValue.curtains : managedCurtains.curtains;
  const isSupported = contextValue
    ? contextValue.isSupported
    : managedCurtains.isSupported;

  // Paint 2x retina archival texture onto <canvas data-sampler="uCardTexture">
  // BEFORE Curtains instantiates the Plane so there is zero blank-plane bug.
  useEffect(() => {
    const wrapper = planeWrapperRef.current;
    const canvas = textureCanvasRef.current;
    if (!wrapper || !canvas) return;

    const paintNow = () => {
      const rect = wrapper.getBoundingClientRect();
      paintArchivalPartnerCard(canvas, rect.width || 300, rect.height || 380, {
        name,
        role,
        focus,
        notable,
        platformLabel,
        index,
      });

      const plane = planeRef.current;
      if (plane && plane.textures && plane.textures[0]) {
        plane.textures[0].needUpdate();
      }
    };

    paintNow();

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) paintNow();
      });
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            paintNow();
            const plane = planeRef.current;
            if (plane) {
              plane.resize();
              const rect = wrapper.getBoundingClientRect();
              if (plane.uniforms?.resolution) {
                (plane.uniforms.resolution.value as Vec2).set(
                  rect.width || 300,
                  rect.height || 380
                );
              }
            }
          })
        : null;

    resizeObserver?.observe(wrapper);

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
    };
  }, [name, role, focus, notable, platformLabel, index, uniqueId]);

  // Register WebGL Plane on the shared Curtains instance
  useEffect(() => {
    const wrapper = planeWrapperRef.current;
    const canvas = textureCanvasRef.current;

    if (!curtains || !isSupported || !wrapper || !canvas) {
      setIsPlaneActive(false);
      return;
    }

    // Guarantee canvas has non-zero 2x retina pixels before Plane initialization
    const rect = wrapper.getBoundingClientRect();
    const widthCss = rect.width || 300;
    const heightCss = rect.height || 380;

    if (canvas.width === 0 || canvas.height === 0) {
      paintArchivalPartnerCard(canvas, widthCss, heightCss, {
        name,
        role,
        focus,
        notable,
        platformLabel,
        index,
      });
    }

    const mouseUniformVec = new Vec2(0, 0);
    const resolutionUniformVec = new Vec2(widthCss, heightCss);

    let plane: Plane | null = null;
    try {
      plane = new Plane(curtains, wrapper, {
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        widthSegments: 28,
        heightSegments: 28,
        transparent: true,
        autoloadSources: true,
        uniforms: {
          time: {
            name: "uTime",
            type: "1f",
            value: 0,
          },
          scrollVelocity: {
            name: "uScrollVelocity",
            type: "1f",
            value: 0,
          },
          hover: {
            name: "uHover",
            type: "1f",
            value: 0,
          },
          opacity: {
            name: "uOpacity",
            type: "1f",
            value: 1,
          },
          mouse: {
            name: "uMouse",
            type: "2f",
            value: mouseUniformVec,
          },
          resolution: {
            name: "uResolution",
            type: "2f",
            value: resolutionUniformVec,
          },
        },
      });
    } catch {
      setIsPlaneActive(false);
      return;
    }

    planeRef.current = plane;

    plane.onReady(() => {
      if (!plane) return;
      if (plane.textures && plane.textures[0]) {
        plane.textures[0].needUpdate();
      }
      setIsPlaneActive(true);
    });

    plane.onError(() => {
      setIsPlaneActive(false);
    });

    let lastFrameTime = performance.now();

    plane.onRender(() => {
      if (!plane) return;

      const now = performance.now();
      const dt = Math.min((now - lastFrameTime) * 0.001, 0.05);
      lastFrameTime = now;

      // Sync WebGL plane position with any GSAP ScrollTrigger pin/transform
      plane.updatePosition();

      // Sync WebGL plane opacity with ancestor CSS/GSAP opacity (e.g. .act4-card-reveal)
      // and hide when outside the viewport so planes never bleed over earlier acts.
      const wrapperRect = wrapper.getBoundingClientRect();
      let safeOpacity = 1;
      if (
        wrapperRect.bottom <= 0 ||
        wrapperRect.top >= window.innerHeight ||
        wrapperRect.width <= 0 ||
        wrapperRect.height <= 0
      ) {
        safeOpacity = 0;
      } else {
        let node: HTMLElement | null = wrapper;
        while (node && node !== document.body) {
          const style = getComputedStyle(node);
          if (style.visibility === "hidden" || style.display === "none") {
            safeOpacity = 0;
            break;
          }
          const op = parseFloat(style.opacity);
          if (Number.isFinite(op)) {
            safeOpacity *= op;
          }
          if (safeOpacity <= 0.001) {
            safeOpacity = 0;
            break;
          }
          node = node.parentElement;
        }
      }

      const state = interactionRef.current;
      const hoverLerp = 1 - Math.pow(0.0012, dt);
      const mouseLerp = 1 - Math.pow(0.0005, dt);
      const velLerp = 1 - Math.pow(0.002, dt);

      state.currentHover += (state.targetHover - state.currentHover) * hoverLerp;
      state.currentMouseX +=
        (state.targetMouseX - state.currentMouseX) * mouseLerp;
      state.currentMouseY +=
        (state.targetMouseY - state.currentMouseY) * mouseLerp;

      const rawVel = scrollVelocityRef?.current ?? 0;
      state.smoothedVelocity += (rawVel - state.smoothedVelocity) * velLerp;

      if (plane.uniforms) {
        plane.uniforms.time.value =
          (plane.uniforms.time.value as number) + dt;
        plane.uniforms.scrollVelocity.value = state.smoothedVelocity;
        plane.uniforms.hover.value = state.currentHover;
        plane.uniforms.opacity.value = safeOpacity;
        mouseUniformVec.set(state.currentMouseX, state.currentMouseY);
      }
    });

    return () => {
      setIsPlaneActive(false);
      if (planeRef.current) {
        try {
          planeRef.current.remove();
        } catch {
          // Safe plane removal
        }
        planeRef.current = null;
      }
    };
  }, [
    curtains,
    isSupported,
    name,
    role,
    focus,
    notable,
    platformLabel,
    index,
    scrollVelocityRef,
  ]);

  const pointerVecRef = useRef<Vec2 | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const plane = planeRef.current;
    if (!plane) return;

    if (!pointerVecRef.current) {
      pointerVecRef.current = new Vec2(e.clientX, e.clientY);
    } else {
      pointerVecRef.current.set(e.clientX, e.clientY);
    }

    const localCoords = plane.mouseToPlaneCoords(pointerVecRef.current);
    interactionRef.current.targetMouseX = localCoords.x;
    interactionRef.current.targetMouseY = localCoords.y;
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    interactionRef.current.targetHover = 1;
    handlePointerMove(e);
  };

  const handlePointerLeave = () => {
    interactionRef.current.targetHover = 0;
  };

  const handleFocus = () => {
    interactionRef.current.targetMouseX = 0;
    interactionRef.current.targetMouseY = 0;
    interactionRef.current.targetHover = 1;
  };

  const handleBlur = () => {
    interactionRef.current.targetHover = 0;
  };

  const focusTags = focus
    .split(/[·•,|/]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <article
      className={`group relative aspect-[4/5] w-full select-none ${className}`}
    >
      {/* Curtains.js Plane Anchor Wrapper */}
      <div
        ref={planeWrapperRef}
        className="curtain-plane relative h-full w-full overflow-hidden"
      >
        {/* 2x Retina Offscreen-Painted Texture Source for curtains.js */}
        <canvas
          ref={textureCanvasRef}
          data-sampler="uCardTexture"
          aria-hidden="true"
          className={`pointer-events-none block h-full w-full transition-opacity duration-200 ${
            isSupported && isPlaneActive ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Graceful Standard HTML Archival Card Fallback when WebGL is unavailable */}
        {!isSupported && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col justify-between border border-[#18221F] bg-gradient-to-b from-[#F0F1EC] to-[#E7E9E1] p-5 text-[#18221F] transition-transform duration-300 group-hover:-translate-y-1"
          >
            {/* Inner Archival Frame & Gold Corner Accents */}
            <div className="pointer-events-none absolute inset-2 border border-[#18221F]/12">
              <span className="absolute -top-px -left-px h-3.5 w-3.5 border-t-[1.5px] border-l-[1.5px] border-[#C5A059]" />
              <span className="absolute -top-px -right-px h-3.5 w-3.5 border-t-[1.5px] border-r-[1.5px] border-[#C5A059]" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
                <span className="inline-flex items-center gap-2 text-[#C5A059]">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C5A059]" />
                  <span>{index}</span>
                </span>
                <span className="text-[#18221F]/70">{role}</span>
              </div>

              <h3 className="mt-4 font-serif text-2xl sm:text-[28px] leading-[1.12] font-normal text-[#18221F]">
                {name}
              </h3>
              <div className="mt-2 h-[1.5px] w-8 bg-[#C5A059]" />

              <div className="mt-4">
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#18221F]/55">
                  Focus
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {focusTags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-[#18221F]/25 bg-[#18221F]/[0.04] px-2 py-0.5 font-mono text-[9.5px] tracking-[0.08em] uppercase text-[#18221F]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative z-10">
              <div className="mb-3">
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#18221F]/55">
                  Notable
                </p>
                <p className="mt-0.5 font-serif text-sm leading-snug text-[#18221F]/85">
                  {notable}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#18221F]/20 pt-2.5 font-mono text-[10.5px] text-[#18221F]">
                <span>{platformLabel}</span>
                <span className="flex h-5 w-5 items-center justify-center border border-[#18221F]/35 text-[11px] transition-colors group-hover:border-[#C5A059] group-hover:text-[#C5A059]">
                  ↗
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transparent Accessible Interactive Link Overlay Directly Over the Plane */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${name} — ${role} (${platformLabel})`}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="absolute inset-0 z-30 block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059]"
      >
        <span className="sr-only">
          {name} — {role}. Focus: {focus}. Notable: {notable}. Open{" "}
          {platformLabel}
        </span>
      </a>
    </article>
  );
}