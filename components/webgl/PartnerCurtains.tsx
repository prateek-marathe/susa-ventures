"use client";

import React, {
  createContext,
  useCallback,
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
  href: string;
  image?: string;
  scrollVelocityRef?: React.MutableRefObject<number>;
  className?: string;
}

interface PartnerCurtainsContextValue {
  curtains: Curtains | null;
  isSupported: boolean;
}

const PartnerCurtainsContext =
  createContext<PartnerCurtainsContextValue | null>(null);

// ============================================================================
// CUSTOM GLSL SHADERS — CURTAINS.JS SIMPLE-PLANE + CLOTH CURLS (HOVER-ONLY)
// ============================================================================

const VERTEX_SHADER = /* glsl */ `
  precision mediump float;

  attribute vec3 aVertexPosition;
  attribute vec2 aTextureCoord;

  uniform mat4 uMVMatrix;
  uniform mat4 uPMatrix;
  uniform mat4 simplePlaneTextureMatrix;

  varying vec3 vVertexPosition;
  varying vec2 vTextureCoord;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMousePosition;
  uniform float uMouseMoveStrength;
  uniform float uHover;

  void main() {
    vec3 vertexPosition = aVertexPosition;

    float distanceFromMouse = distance(uMousePosition, vec2(vertexPosition.x, vertexPosition.y));
    float waveSinusoid = cos(5.5 * (distanceFromMouse - (uTime / 65.0)));
    float distanceStrength = (0.42 / (distanceFromMouse + 0.42));

    float activeStrength = (0.55 + uMouseMoveStrength * 0.45) * uHover;
    float distortionEffect = distanceStrength * waveSinusoid * activeStrength;

    float curtainCurl = sin((vertexPosition.x - uMousePosition.x) * 8.5 - (uTime / 55.0))
      * cos((vertexPosition.y - uMousePosition.y) * 4.5)
      * distanceStrength
      * 0.35
      * activeStrength;

    float aspect = uResolution.y > 0.0 ? (uResolution.x / uResolution.y) : 1.0;
    vertexPosition.z += (distortionEffect + curtainCurl) / 22.0;
    vertexPosition.x += (distortionEffect / 28.0) * aspect * (uMousePosition.x - vertexPosition.x);
    vertexPosition.y += (distortionEffect / 28.0) * (uMousePosition.y - vertexPosition.y);

    gl_Position = uPMatrix * uMVMatrix * vec4(vertexPosition, 1.0);

    vTextureCoord = (simplePlaneTextureMatrix * vec4(aTextureCoord, 0.0, 1.0)).xy;
    vVertexPosition = vertexPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  varying vec3 vVertexPosition;
  varying vec2 vTextureCoord;

  uniform sampler2D simplePlaneTexture;
  uniform float uHover;
  uniform float uOpacity;

  void main() {
    vec4 finalColor = texture2D(simplePlaneTexture, vTextureCoord);

    float zRelief = vVertexPosition.z * 1.45 * uHover;
    finalColor.rgb -= clamp(-zRelief, 0.0, 0.22);
    finalColor.rgb += clamp(zRelief, 0.0, 0.22);

    float alpha = finalColor.a * uOpacity;
    gl_FragColor = vec4(finalColor.rgb * alpha, alpha);
  }
`;

// ============================================================================
// SINGLETON CURTAINS INSTANCE MANAGER WITH CLEAN .dispose() TEARDOWN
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
        pixelRatio: Math.min(2, window.devicePixelRatio || 1),
        premultipliedAlpha: true,
        antialias: true,
        production: true,
      });

      instance
        .onError(() => {
          sharedSupported = false;
          if (sharedCurtains) {
            try {
              sharedCurtains.dispose();
            } catch {
              // Safe disposal
            }
            sharedCurtains = null;
          }
          if (sharedHostElement && sharedHostElement.parentNode) {
            sharedHostElement.parentNode.removeChild(sharedHostElement);
            sharedHostElement = null;
          }
          notifySubscribers();
        })
        .onContextLost(() => {
          try {
            instance.restoreContext();
          } catch {
            sharedSupported = false;
            notifySubscribers();
          }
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
// EDITORIAL MONOCHROME SLATE / IVORY PORTRAIT HELPERS
// ============================================================================

function getPartnerVariant(name: string): number {
  const lower = name.toLowerCase();
  if (lower.includes("chad")) return 0;
  if (lower.includes("pratyush")) return 1;
  if (lower.includes("misha")) return 2;
  if (lower.includes("shaheer")) return 3;
  let hash = 0;
  for (let i = 0; i < lower.length; i++) {
    hash = (hash * 31 + lower.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 4;
}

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
    rootStyles.getPropertyValue("--font-eb-garamond").trim() ||
    bodyStyles.getPropertyValue("--font-eb-garamond").trim();
  const monoVar =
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

/**
 * Draws a clean circular dark-slate portrait medallion with the partner's photo
 * (or fallback silhouette) and a 1px edge border.
 */
function drawSolidSlatePortrait(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  name: string,
  portraitImg?: HTMLImageElement | null
) {
  const variant = getPartnerVariant(name);

  ctx.save();

  // 1. Solid Deep Slate Circular Aperture (#151C20)
  ctx.fillStyle = "#151C20";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // 2. Clipped Partner Photo or Fallback Ivory Silhouette
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 0.5, 0, Math.PI * 2);
  ctx.clip();

  if (
    portraitImg &&
    portraitImg.complete &&
    portraitImg.naturalWidth > 0 &&
    portraitImg.naturalHeight > 0
  ) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const imgW = portraitImg.naturalWidth;
    const imgH = portraitImg.naturalHeight;
    const diameter = radius * 2;
    const coverScale = Math.max(diameter / imgW, diameter / imgH);
    const drawW = imgW * coverScale;
    const drawH = imgH * coverScale;
    const drawX = cx - drawW * 0.5;
    // Slight upper-center framing bias so head/eyes stay centered
    const drawY = cy - radius - (drawH - diameter) * 0.22;

    ctx.drawImage(portraitImg, drawX, drawY, drawW, drawH);
  } else {
    // Subtle architectural crosshair axes
    ctx.strokeStyle = "#212B31";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.moveTo(cx - radius, cy - radius * 0.14);
    ctx.lineTo(cx + radius, cy - radius * 0.14);
    ctx.stroke();

    const headY = cy - radius * 0.16;
    const headRx = variant === 2 ? radius * 0.245 : radius * 0.26;
    const headRy = variant === 2 ? radius * 0.31 : radius * 0.32;
    const shoulderY = cy + radius * 0.44;
    const shoulderHalfW = variant === 2 ? radius * 0.74 : radius * 0.82;

    // Shoulders & tailored jacket silhouette
    ctx.fillStyle = "#D4DCE1";
    ctx.beginPath();
    ctx.moveTo(cx - shoulderHalfW, cy + radius * 1.05);
    ctx.quadraticCurveTo(
      cx - shoulderHalfW * 0.92,
      shoulderY,
      cx - radius * 0.2,
      shoulderY - radius * 0.08
    );
    ctx.lineTo(cx + radius * 0.2, shoulderY - radius * 0.08);
    ctx.quadraticCurveTo(
      cx + shoulderHalfW * 0.92,
      shoulderY,
      cx + shoulderHalfW,
      cy + radius * 1.05
    );
    ctx.closePath();
    ctx.fill();

    // Tailored lapel contour in solid dark slate
    ctx.strokeStyle = "#1B2328";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.22, shoulderY - radius * 0.06);
    ctx.lineTo(cx, shoulderY + radius * 0.34);
    ctx.lineTo(cx + radius * 0.22, shoulderY - radius * 0.06);
    ctx.stroke();

    // Neck column
    ctx.fillStyle = "#E4EAEE";
    ctx.fillRect(
      cx - radius * 0.115,
      headY + headRy * 0.72,
      radius * 0.23,
      radius * 0.36
    );

    // Head silhouette
    ctx.fillStyle = "#F2F5F7";
    ctx.beginPath();
    ctx.ellipse(cx, headY, headRx, headRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair contour
    ctx.fillStyle = "#BAC5CC";
    ctx.beginPath();
    if (variant === 0) {
      ctx.ellipse(
        cx - radius * 0.02,
        headY - headRy * 0.56,
        headRx * 1.02,
        headRy * 0.48,
        -0.08,
        Math.PI,
        Math.PI * 2
      );
    } else if (variant === 1) {
      ctx.ellipse(
        cx,
        headY - headRy * 0.52,
        headRx * 1.06,
        headRy * 0.55,
        0,
        Math.PI * 0.95,
        Math.PI * 2.05
      );
    } else if (variant === 2) {
      ctx.ellipse(
        cx,
        headY - headRy * 0.1,
        headRx * 1.24,
        headRy * 1.06,
        0,
        Math.PI * 0.88,
        Math.PI * 2.12
      );
    } else {
      ctx.ellipse(
        cx + radius * 0.01,
        headY - headRy * 0.58,
        headRx * 1.01,
        headRy * 0.44,
        0.06,
        Math.PI,
        Math.PI * 2
      );
    }
    ctx.fill();
  }

  ctx.restore(); // End circular aperture clip

  // 3. Crisp 1px Solid Slate-Silver Circular Border
  ctx.strokeStyle = "#3E4E57";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// 2X RETINA OFFSCREEN CANVAS PAINTER — SOLID DARK SLATE CARD
// ============================================================================

function paintSolidSlateCard(
  canvas: HTMLCanvasElement,
  widthCss: number,
  heightCss: number,
  data: {
    name: string;
    role: string;
    portraitImg?: HTMLImageElement | null;
  }
) {
  const w = Math.max(220, Math.round(widthCss));
  const h = Math.max(280, Math.round(heightCss));
  const dpr = 2;

  canvas.width = w * dpr;
  canvas.height = h * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);

  const fonts = resolveFontFamilies();

  // 1. Solid Opaque Dark Slate Background (#1E272C)
  ctx.fillStyle = "#1E272C";
  ctx.fillRect(0, 0, w, h);

  // 2. Crisp 1px Solid Slate Architectural Border (#324048)
  ctx.strokeStyle = "#324048";
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

  // Inner archival hairline (#27333A)
  const inset = 10;
  ctx.strokeStyle = "#27333A";
  ctx.lineWidth = 1;
  ctx.strokeRect(
    inset + 0.5,
    inset + 0.5,
    w - inset * 2 - 1,
    h - inset * 2 - 1
  );

  // 3. Solid Dark-Slate Portrait Artwork
  const portraitRadius = Math.round(Math.min(w * 0.235, h * 0.19));
  const portraitCenterX = w * 0.5;
  const portraitCenterY = Math.round(h * 0.36);

  drawSolidSlatePortrait(
    ctx,
    portraitCenterX,
    portraitCenterY,
    portraitRadius,
    data.name,
    data.portraitImg
  );

  // 4. Partner Name in EB Garamond (#F2F5F7)
  const padX = Math.round(w * 0.1);
  const maxTextW = w - padX * 2;
  const nameFontSize = Math.max(21, Math.min(28, Math.round(w * 0.094)));

  ctx.font = `400 ${nameFontSize}px ${fonts.serif}`;
  ctx.fillStyle = "#F2F5F7";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const nameLines = wrapCanvasText(ctx, data.name, maxTextW).slice(0, 2);
  let textCursorY = portraitCenterY + portraitRadius + Math.round(h * 0.13);

  nameLines.forEach((line, idx) => {
    ctx.fillText(line, w * 0.5, textCursorY + idx * (nameFontSize * 1.14));
  });

  textCursorY +=
    Math.max(1, nameLines.length) * (nameFontSize * 1.14) +
    Math.round(h * 0.022);

  // Solid horizontal divider rule (#324048)
  ctx.strokeStyle = "#324048";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 18, textCursorY);
  ctx.lineTo(w * 0.5 + 18, textCursorY);
  ctx.stroke();

  // 5. Designation in JetBrains Mono (#96A8B2, uppercase tracking)
  textCursorY += Math.round(h * 0.052);
  const roleFontSize = Math.max(9, Math.min(10.5, Math.round(w * 0.036)));
  ctx.font = `500 ${roleFontSize}px ${fonts.mono}`;
  ctx.fillStyle = "#96A8B2";

  const upperRole = data.role.toUpperCase();
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      "1.8px";
  }

  const roleLines = wrapCanvasText(ctx, upperRole, maxTextW).slice(0, 2);
  roleLines.forEach((line, idx) => {
    ctx.fillText(line, w * 0.5, textCursorY + idx * (roleFontSize * 1.45));
  });

  ctx.restore();
}

// ============================================================================
// SOLID DARK SLATE FALLBACK PORTRAIT ARTWORK (WHEN WEBGL IS UNAVAILABLE)
// ============================================================================

function FallbackPortraitArtwork({
  name,
  image,
}: {
  name: string;
  image?: string;
}) {
  const variant = getPartnerVariant(name);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative mx-auto flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center">
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <clipPath id={`slate-fallback-clip-${variant}`}>
            <circle cx="60" cy="60" r="50" />
          </clipPath>
        </defs>

        <circle cx="60" cy="60" r="50" fill="#151C20" />

        {(!image || imgFailed) && (
          <g clipPath={`url(#slate-fallback-clip-${variant})`}>
            <line
              x1="60"
              y1="10"
              x2="60"
              y2="110"
              stroke="#212B31"
              strokeWidth="0.8"
            />
            <path
              d={
                variant === 2
                  ? "M22 114 C26 84, 46 78, 60 78 C74 78, 94 84, 98 114 Z"
                  : "M18 114 C23 82, 44 77, 60 77 C76 77, 97 82, 102 114 Z"
              }
              fill="#D4DCE1"
            />
            <path
              d="M49 78 L60 97 L71 78"
              fill="none"
              stroke="#1B2328"
              strokeWidth="1.5"
            />
            <rect x="54" y="62" width="12" height="19" fill="#E4EAEE" />
            <ellipse
              cx="60"
              cy="51"
              rx={variant === 2 ? "12.5" : "13.2"}
              ry="16.2"
              fill="#F2F5F7"
            />
          </g>
        )}

        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke="#3E4E57"
          strokeWidth="1.2"
        />
      </svg>

      {image && !imgFailed && (
        <img
          src={image}
          alt={name}
          onError={() => setImgFailed(true)}
          className="pointer-events-none absolute inset-[8.33%] h-[83.33%] w-[83.33%] rounded-full object-cover object-[50%_22%]"
        />
      )}
    </div>
  );
}

// ============================================================================
// <WebGLPartnerCard> COMPONENT
// ============================================================================

export function WebGLPartnerCard({
  name,
  role,
  href,
  image,
  className = "",
}: WebGLPartnerCardProps) {
  const uniqueId = useId();
  const contextValue = useContext(PartnerCurtainsContext);

  const planeWrapperRef = useRef<HTMLDivElement | null>(null);
  const textureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const planeRef = useRef<Plane | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const [managedCurtains, setManagedCurtains] = useState<{
    curtains: Curtains | null;
    isSupported: boolean;
  }>({ curtains: null, isSupported: true });

  const [isPlaneActive, setIsPlaneActive] = useState(false);

  const interactionRef = useRef({
    isHovered: false,
    targetHover: 0,
    currentHover: 0,
    mousePosition: new Vec2(),
    mouseLastPosition: new Vec2(),
    deltasMax: 0,
    deltasApplied: 0,
    time: 0,
  });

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

  const paintCardTexture = useCallback(() => {
    const wrapper = planeWrapperRef.current;
    const canvas = textureCanvasRef.current;
    if (!wrapper || !canvas) return;

    const rect = wrapper.getBoundingClientRect();
    paintSolidSlateCard(canvas, rect.width || 256, rect.height || 320, {
      name,
      role,
      portraitImg: loadedImageRef.current,
    });

    const plane = planeRef.current;
    if (plane && plane.textures && plane.textures[0]) {
      plane.textures[0].needUpdate();
    }
  }, [name, role]);

  // Preload partner portrait image and repaint WebGL texture once decoded
  useEffect(() => {
    if (!image) {
      loadedImageRef.current = null;
      paintCardTexture();
      return;
    }

    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      if (cancelled) return;
      loadedImageRef.current = img;
      paintCardTexture();
    };

    img.onerror = () => {
      if (cancelled) return;
      loadedImageRef.current = null;
      paintCardTexture();
    };

    img.src = image;

    return () => {
      cancelled = true;
    };
  }, [image, paintCardTexture]);

  // Paint 2x Retina solid dark-slate card texture onto <canvas data-sampler="simplePlaneTexture">
  useEffect(() => {
    const wrapper = planeWrapperRef.current;
    const canvas = textureCanvasRef.current;
    if (!wrapper || !canvas) return;

    paintCardTexture();

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) paintCardTexture();
      });
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            paintCardTexture();
            const plane = planeRef.current;
            if (plane) {
              plane.resize();
              const rect = plane.getBoundingRect();
              if (plane.uniforms?.resolution) {
                plane.uniforms.resolution.value = [rect.width, rect.height];
              }
            }
          })
        : null;

    resizeObserver?.observe(wrapper);

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
    };
  }, [paintCardTexture, uniqueId]);

  // Register WebGL Plane on shared Curtains instance
  useEffect(() => {
    const wrapper = planeWrapperRef.current;
    const canvas = textureCanvasRef.current;

    if (!curtains || !isSupported || !wrapper || !canvas) {
      setIsPlaneActive(false);
      return;
    }

    const rect = wrapper.getBoundingClientRect();
    const widthCss = rect.width || 256;
    const heightCss = rect.height || 320;

    if (canvas.width === 0 || canvas.height === 0) {
      paintSolidSlateCard(canvas, widthCss, heightCss, {
        name,
        role,
        portraitImg: loadedImageRef.current,
      });
    }

    const planeMouseUniform = new Vec2(0, 0);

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
          resolution: {
            name: "uResolution",
            type: "2f",
            value: [widthCss, heightCss],
          },
          time: {
            name: "uTime",
            type: "1f",
            value: 0,
          },
          mousePosition: {
            name: "uMousePosition",
            type: "2f",
            value: planeMouseUniform,
          },
          mouseMoveStrength: {
            name: "uMouseMoveStrength",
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
        },
      });
    } catch {
      setIsPlaneActive(false);
      return;
    }

    planeRef.current = plane;

    plane
      .onReady(() => {
        if (!plane) return;
        plane.setPerspective(35);
        if (plane.textures && plane.textures[0]) {
          plane.textures[0].needUpdate();
        }
        setIsPlaneActive(true);
      })
      .onAfterResize(() => {
        if (!plane) return;
        const planeBoundingRect = plane.getBoundingRect();
        if (plane.uniforms?.resolution) {
          plane.uniforms.resolution.value = [
            planeBoundingRect.width,
            planeBoundingRect.height,
          ];
        }
      })
      .onError(() => {
        setIsPlaneActive(false);
      });

    plane.onRender(() => {
      if (!plane) return;

      plane.updatePosition();

      let effectiveOpacity = 1;
      let node: HTMLElement | null = wrapper;
      while (node && node !== document.body) {
        const op = parseFloat(getComputedStyle(node).opacity);
        if (Number.isFinite(op)) {
          effectiveOpacity *= op;
        }
        node = node.parentElement;
      }

      const state = interactionRef.current;

      state.currentHover += (state.targetHover - state.currentHover) * 0.08;
      if (!state.isHovered && state.currentHover < 0.0005) {
        state.currentHover = 0;
      }

      if (state.currentHover > 0.0005) {
        state.time += 1.0 + state.deltasApplied * 0.85;
      }

      state.deltasApplied += (state.deltasMax - state.deltasApplied) * 0.04;
      state.deltasMax += (0 - state.deltasMax) * 0.025;

      if (plane.uniforms) {
        plane.uniforms.time.value = state.time;
        plane.uniforms.mouseMoveStrength.value = state.deltasApplied;
        plane.uniforms.hover.value = state.currentHover;
        plane.uniforms.opacity.value = effectiveOpacity;
      }
    });

    return () => {
      setIsPlaneActive(false);
      if (planeRef.current) {
        try {
          planeRef.current.remove();
        } catch {
          // Safe cleanup
        }
        planeRef.current = null;
      }
    };
  }, [curtains, isSupported, name, role]);

  const updateCursorFromClientCoords = (
    clientX: number,
    clientY: number,
    isInitialEnter: boolean
  ) => {
    const plane = planeRef.current;
    const state = interactionRef.current;

    state.isHovered = true;
    state.targetHover = 1;

    if (isInitialEnter) {
      state.mousePosition.set(clientX, clientY);
      state.mouseLastPosition.set(clientX, clientY);
      state.deltasMax = Math.max(state.deltasMax, 1.4);
    } else {
      state.mouseLastPosition.copy(state.mousePosition);
      if (curtains) {
        state.mousePosition.set(
          curtains.lerp(state.mousePosition.x, clientX, 0.45),
          curtains.lerp(state.mousePosition.y, clientY, 0.45)
        );
      } else {
        state.mousePosition.set(clientX, clientY);
      }

      const delta =
        Math.hypot(
          state.mousePosition.x - state.mouseLastPosition.x,
          state.mousePosition.y - state.mouseLastPosition.y
        ) / 22;
      const clampedDelta = Math.min(4, delta);
      if (clampedDelta >= state.deltasMax) {
        state.deltasMax = clampedDelta;
      }
    }

    if (plane && plane.uniforms?.mousePosition) {
      plane.uniforms.mousePosition.value = plane.mouseToPlaneCoords(
        state.mousePosition
      );
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    updateCursorFromClientCoords(e.clientX, e.clientY, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    updateCursorFromClientCoords(e.clientX, e.clientY, false);
  };

  const handlePointerLeave = () => {
    const state = interactionRef.current;
    state.isHovered = false;
    state.targetHover = 0;
  };

  const handleFocus = () => {
    const wrapper = planeWrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    updateCursorFromClientCoords(
      rect.left + rect.width * 0.5,
      rect.top + rect.height * 0.45,
      true
    );
  };

  const handleBlur = () => {
    handlePointerLeave();
  };

  return (
    <article
      className={`group relative aspect-[4/5] w-full select-none ${className}`}
    >
      {/* Curtains.js Plane Anchor Wrapper */}
      <div
        ref={planeWrapperRef}
        className="curtain-plane relative h-full w-full overflow-hidden bg-[#1E272C]"
      >
        {/* 2x Retina Offscreen-Painted Solid Dark Slate Texture */}
        <canvas
          ref={textureCanvasRef}
          data-sampler="simplePlaneTexture"
          aria-hidden="true"
          className={`pointer-events-none block h-full w-full transition-opacity duration-300 ${
            isSupported && isPlaneActive ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Automatic Solid Dark Slate Fallback when WebGL is unavailable */}
        {!isSupported && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center border border-[#324048] bg-[#1E272C] px-5 py-6 text-center transition-transform duration-500 ease-out group-hover:-translate-y-1"
          >
            <div className="pointer-events-none absolute inset-2.5 border border-[#27333A]" />

            <FallbackPortraitArtwork name={name} image={image} />

            <h3 className="mt-5 font-serif text-xl sm:text-2xl leading-tight font-normal text-[#F2F5F7]">
              {name}
            </h3>

            <div className="my-2.5 h-px w-8 bg-[#324048]" />

            <p className="font-mono text-[10px] leading-relaxed tracking-[0.18em] uppercase text-[#96A8B2]">
              {role}
            </p>
          </div>
        )}
      </div>

      {/* Accessible External Link Overlay Across Entire Card Surface */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${name} — ${role}`}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="absolute inset-0 z-30 block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D2DEE4]"
      >
        <span className="sr-only">
          {name} — {role}
        </span>
      </a>
    </article>
  );
}