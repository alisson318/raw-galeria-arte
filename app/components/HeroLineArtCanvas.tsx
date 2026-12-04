"use client";

/**
 * Hero line-art entrance: same soak / bleed / dry pipeline as ink-headline,
 * driven by a stroke mask sampled from the illustration (white on black).
 */

import { useEffect, useRef } from "react";
import {
  HANDOFF,
  MAX_UNITS,
  allocInkId,
  colorToRgb,
  createTween,
  getSurface,
  handoffAt,
  totalTime,
  unitProgress,
  type DrawUniforms,
} from "@/components/ui/ink-headline";

type CoverDraw = {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
};

/**
 * Built-in empty margin inside hero-faces.png (first bright stroke ~46/1620).
 * Crop exactly to that tip so the outermost left stroke kisses x=0 —
 * no further bleed, or the stroke gets clipped.
 */
const SOURCE_LEFT_CROP_RATIO = 46 / 1620;
const REDUCED = "(prefers-reduced-motion: reduce)";
const DEFAULT_DURATION = 1800;
const WHITE_INK: [number, number, number] = [1, 1, 1];

export type HeroLineArtCanvasProps = {
  src: string;
  alt: string;
  className?: string;
  /** Time for the soak → bleed → dry cycle, in ms. Default 1800 (ink-headline). */
  duration?: number;
  /** How far wet ink bleeds past the strokes before drying back, 0–1. */
  bleed?: number;
  /** Softness of the soaking front, 0.02–0.4. */
  feather?: number;
  /** Size of ink patches: larger is finer. */
  noiseScale?: number;
  /** CSS color of the ink while it soaks. Default #FFFFFF. */
  inkColor?: string;
  /** Ink once in view and stay. Default true. */
  once?: boolean;
  /** ms to wait after inView before the soak starts. */
  delay?: number;
  dprCap?: number;
};

function coverLeftTop(
  imgW: number,
  imgH: number,
  boxW: number,
  boxH: number,
): CoverDraw {
  const sx = Math.min(
    imgW - 1,
    Math.max(0, Math.round(imgW * SOURCE_LEFT_CROP_RATIO)),
  );
  const sy = 0;
  const sw = Math.max(1, imgW - sx);
  const sh = Math.max(1, imgH - sy);
  const scale = Math.max(boxW / sw, boxH / sh);
  return {
    sx,
    sy,
    sw,
    sh,
    dx: 0,
    dy: 0,
    dw: sw * scale,
    dh: sh * scale,
  };
}

function clamp01(t: number) {
  return Math.min(1, Math.max(0, t));
}

export default function HeroLineArtCanvas({
  src,
  alt,
  className,
  duration = DEFAULT_DURATION,
  bleed = 0.6,
  feather = 0.12,
  noiseScale = 2.2,
  inkColor = "#FFFFFF",
  once = true,
  delay = 0,
  dprCap = 2,
}: HeroLineArtCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const finalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const optsRef = useRef({ duration, bleed, feather, noiseScale, inkColor });
  optsRef.current = { duration, bleed, feather, noiseScale, inkColor };

  useEffect(() => {
    const wrap = wrapRef.current;
    const inkCanvas = inkCanvasRef.current;
    const finalCanvas = finalCanvasRef.current;
    if (!wrap || !inkCanvas || !finalCanvas) return;

    const reduced = window.matchMedia(REDUCED).matches;
    const inkCtx = inkCanvas.getContext("2d");
    const finalCtx = finalCanvas.getContext("2d", { alpha: false });
    if (!inkCtx || !finalCtx) return;

    const surf = reduced ? null : getSurface();
    const id = surf ? allocInkId() : -1;
    const mask = document.createElement("canvas");
    const unitsBuf = new Float32Array(MAX_UNITS);
    const spansBuf = new Float32Array(MAX_UNITS * 2);
    const tilesBuf = new Float32Array(MAX_UNITS * 4);

    let dead = false;
    let ready = false;
    let pending = false;
    let handedOff = false;
    let P = 0;
    let W = 0;
    let H = 0;
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let em = 48;
    let draw: CoverDraw | null = null;
    let tween: { cancel: () => void } | null = null;
    let delayId = 0;
    let rebuildRaf = 0;
    let image: HTMLImageElement | null = null;

    const inkRgb = (): [number, number, number] => {
      const o = optsRef.current;
      return colorToRgb(o.inkColor) ?? WHITE_INK;
    };

    const paintFinal = () => {
      if (!draw || !image || !image.naturalWidth) return;
      const pixelW = Math.max(1, Math.round(cssW * dpr));
      const pixelH = Math.max(1, Math.round(cssH * dpr));
      if (finalCanvas.width !== pixelW) finalCanvas.width = pixelW;
      if (finalCanvas.height !== pixelH) finalCanvas.height = pixelH;
      finalCanvas.style.width = `${cssW}px`;
      finalCanvas.style.height = `${cssH}px`;
      finalCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      finalCtx.fillStyle = "#000000";
      finalCtx.fillRect(0, 0, cssW, cssH);
      finalCtx.drawImage(
        image,
        draw.sx,
        draw.sy,
        draw.sw,
        draw.sh,
        draw.dx,
        draw.dy,
        draw.dw,
        draw.dh,
      );
      finalCanvas.style.visibility = "visible";
      inkCanvas.style.visibility = "hidden";
      inkCtx.clearRect(0, 0, W || pixelW, H || pixelH);
    };

    const paint = () => {
      if (dead || !ready || !W || !H) return;
      const o = optsRef.current;
      const p = unitProgress(P, 0, 1, o.duration, 0);
      unitsBuf.fill(0);
      unitsBuf[0] = p;

      const showFinal = handoffAt(p) >= 1;
      if (showFinal) {
        if (!handedOff) {
          handedOff = true;
          paintFinal();
        }
        return;
      }

      handedOff = false;
      finalCanvas.style.visibility = "hidden";
      inkCanvas.style.visibility = "visible";

      if (!surf || p <= 0) {
        inkCtx.clearRect(0, 0, W, H);
        return;
      }

      const uniforms: DrawUniforms = {
        units: unitsBuf,
        spans: spansBuf,
        tiles: tilesBuf,
        feather: o.feather,
        bleed: clamp01(o.bleed),
        noiseScale: o.noiseScale,
        em: em * dpr,
        lod: Math.max(0, Math.log2(Math.max(1, em * dpr * 0.12))),
        ink: inkRgb(),
      };
      surf.draw(id, inkCtx, W, H, uniforms);
    };

    const build = () => {
      if (dead || !image || !image.naturalWidth) return;
      cssW = Math.max(1, wrap.clientWidth);
      cssH = Math.max(1, wrap.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      W = Math.max(1, Math.min(4096, Math.round(cssW * dpr)));
      H = Math.max(1, Math.min(4096, Math.round(cssH * dpr)));
      em = Math.max(32, Math.min(cssW, cssH) * 0.08);

      inkCanvas.width = W;
      inkCanvas.height = H;
      inkCanvas.style.width = `${cssW}px`;
      inkCanvas.style.height = `${cssH}px`;

      draw = coverLeftTop(
        image.naturalWidth,
        image.naturalHeight,
        cssW,
        cssH,
      );

      if (reduced || !surf) {
        ready = true;
        paintFinal();
        return;
      }

      // Stroke mask: R = coverage (luma of white lines), G = unit index 1 over the tile.
      mask.width = W;
      mask.height = H;
      const m = mask.getContext("2d", { willReadFrequently: true });
      if (!m) return;

      m.setTransform(1, 0, 0, 1, 0, 0);
      m.fillStyle = "#000000";
      m.fillRect(0, 0, W, H);
      m.setTransform(dpr, 0, 0, dpr, 0, 0);
      m.drawImage(
        image,
        draw.sx,
        draw.sy,
        draw.sw,
        draw.sh,
        draw.dx,
        draw.dy,
        draw.dw,
        draw.dh,
      );
      m.setTransform(1, 0, 0, 1, 0, 0);

      const imgData = m.getImageData(0, 0, W, H);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]!;
        const g = data[i + 1]!;
        const b = data[i + 2]!;
        const a = data[i + 3]!;
        const luma =
          a < 8 ? 0 : Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        data[i] = luma;
        data[i + 1] = 1; // unit 0 → g = 1
        data[i + 2] = 0;
        data[i + 3] = 255;
      }
      m.putImageData(imgData, 0, 0);

      spansBuf.fill(0);
      spansBuf[0] = 0;
      spansBuf[1] = 1;
      tilesBuf.fill(0);
      tilesBuf[0] = 0;
      tilesBuf[1] = 0;
      tilesBuf[2] = W;
      tilesBuf[3] = H;

      surf.upload(id, mask);
      ready = true;
      paint();
    };

    const animateTo = (target: number) => {
      tween?.cancel();
      const o = optsRef.current;
      const T = totalTime(o.duration, 0, 1);
      const ms = T * Math.abs(target - P) * (target < P ? 0.6 : 1);
      tween = createTween({
        from: P,
        to: target,
        duration: ms,
        ease: (t) => t,
        onUpdate: (v) => {
          P = v;
          paint();
        },
        onDone: () => {
          tween = null;
        },
      });
    };

    const start = () => {
      if (delayId) window.clearTimeout(delayId);
      if (delay > 0) {
        delayId = window.setTimeout(() => {
          delayId = 0;
          animateTo(1);
        }, delay);
      } else {
        animateTo(1);
      }
    };

    if (surf) surf.register(id, paint);

    const img = new Image();
    img.decoding = "async";
    img.src = src;
    image = img;

    const onReady = () => {
      if (dead) return;
      build();
      if (pending) {
        pending = false;
        start();
      } else if (reduced) {
        paintFinal();
      }
    };

    if (img.complete && img.naturalWidth) onReady();
    else {
      img.addEventListener("load", onReady);
      img.addEventListener("error", onReady);
    }

    const scheduleRebuild = () => {
      cancelAnimationFrame(rebuildRaf);
      rebuildRaf = requestAnimationFrame(() => {
        // After handoff, only refresh the crisp cover layout.
        if (handedOff || reduced || !surf) {
          if (image?.naturalWidth) {
            cssW = Math.max(1, wrap.clientWidth);
            cssH = Math.max(1, wrap.clientHeight);
            dpr = Math.min(window.devicePixelRatio || 1, dprCap);
            draw = coverLeftTop(
              image.naturalWidth,
              image.naturalHeight,
              cssW,
              cssH,
            );
            paintFinal();
          }
          return;
        }
        build();
      });
    };
    const ro = new ResizeObserver(scheduleRebuild);
    ro.observe(wrap);

    let io: IntersectionObserver | null = null;
    if (!reduced) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry) return;
          if (entry.isIntersecting) {
            if (ready) start();
            else pending = true;
            if (once) io?.disconnect();
          } else if (!once) {
            pending = false;
            if (delayId) {
              window.clearTimeout(delayId);
              delayId = 0;
            }
            animateTo(0);
          }
        },
        { threshold: 0.35 },
      );
      io.observe(wrap);
    }

    return () => {
      dead = true;
      tween?.cancel();
      tween = null;
      if (delayId) window.clearTimeout(delayId);
      cancelAnimationFrame(rebuildRaf);
      ro.disconnect();
      io?.disconnect();
      img.removeEventListener("load", onReady);
      img.removeEventListener("error", onReady);
      if (surf && id >= 0) surf.forget(id);
    };
  }, [src, duration, bleed, feather, noiseScale, inkColor, once, delay, dprCap]);

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ backgroundColor: "#000000" }}
      role="img"
      aria-label={alt}
    >
      <canvas
        ref={finalCanvasRef}
        className="absolute inset-0 h-full w-full [transform:translateZ(0)]"
        style={{ visibility: "hidden" }}
        aria-hidden
      />
      <canvas
        ref={inkCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full [transform:translateZ(0)]"
        aria-hidden
      />
    </div>
  );
}
