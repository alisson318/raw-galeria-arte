"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

type ColorTuple = [string, number, number, number];

const DEFAULT_COLORS: ColorTuple[] = [
  ["red", 255, 69, 58],
  ["orange", 255, 149, 0],
  ["yellow", 255, 214, 10],
  ["green", 52, 199, 89],
  ["mint", 0, 199, 190],
  ["teal", 48, 176, 199],
  ["blue", 0, 122, 255],
  ["indigo", 88, 86, 214],
  ["purple", 175, 82, 222],
  ["pink", 255, 45, 85],
  ["rose", 255, 100, 130],
  ["lime", 164, 255, 46],
  ["aqua", 46, 255, 220],
  ["sky", 100, 200, 255],
  ["violet", 205, 150, 255],
  ["gold", 255, 215, 0],
];

interface AnimatedDotsProps {
  dotsNum?: number;
  dotRadius?: number;
  dotSpacing?: number;
  speedRange?: [number, number];
  backgroundColor?: string;
  opacity?: number;
  blendMode?: GlobalCompositeOperation;
  fullScreen?: boolean;
  className?: string;
  colors?: ColorTuple[];
}

export const AnimatedDots: React.FC<AnimatedDotsProps> = ({
  dotsNum = 60,
  dotRadius = 10,
  dotSpacing = 0,
  speedRange = [1, 4],
  backgroundColor = "transparent",
  opacity = 1,
  blendMode = "normal",
  fullScreen = true,
  className = "",
  colors = DEFAULT_COLORS,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<
    {
      i: number;
      velocity: number;
      ranVelocity: number;
      ranColor: number;
      radius: number;
      x: number;
      y: number;
      draw: () => void;
    }[]
  >([]);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d")!;
    const TWO_PI = 2 * Math.PI;
    let width = fullScreen ? window.innerWidth : canvas.offsetWidth;
    let height = fullScreen ? window.innerHeight : canvas.offsetHeight;

    const requestAnimFrame =
      window.requestAnimationFrame ||
      ((callback: FrameRequestCallback) =>
        window.setTimeout(callback, 1000 / 60));

    class Dot {
      i: number;
      velocity: number;
      ranVelocity: number;
      ranColor: number;
      radius: number;
      x: number;
      y: number;

      constructor(i: number) {
        this.i = i;
        this.velocity = 0;
        this.radius = dotRadius;
        this.ranVelocity =
          Math.random() * (speedRange[1] - speedRange[0]) + speedRange[0];
        this.ranColor = Math.round(Math.random() * (colors.length - 1));
        this.x = this.radius + i * (this.radius * 2 + dotSpacing);
        this.y = -this.radius;
      }

      draw() {
        this.velocity += this.ranVelocity;
        const colorIncrement =
          255 - Math.round(this.velocity * (255 / (height + this.radius)));
        ctx.fillStyle = this.updateColors(
          colors[this.ranColor],
          colorIncrement,
        );
        ctx.globalAlpha = opacity;
        ctx.globalCompositeOperation = blendMode as GlobalCompositeOperation;

        if (this.velocity >= height + this.radius) {
          this.velocity = 0;
          this.ranColor = Math.round(Math.random() * (colors.length - 1));
          this.ranVelocity =
            Math.random() * (speedRange[1] - speedRange[0]) + speedRange[0];
        }

        this.y = -this.radius + this.velocity;

        ctx.beginPath();
        ctx.arc(this.x % width, this.y, this.radius, 0, TWO_PI, false);
        ctx.fill();
      }

      updateColors(selectedColor: ColorTuple, increment: number) {
        let [type, r, g, b] = selectedColor;

        if (type === "red") r = increment;
        else if (type === "green") g = increment;
        else if (type === "blue") b = increment;

        return `rgba(${r}, ${g}, ${b}, 1)`;
      }
    }

    const createDots = () => {
      dotsRef.current = [];
      for (let i = 0; i < dotsNum; i++) {
        dotsRef.current.push(new Dot(i));
      }
    };

    const resizeCanvas = () => {
      width = fullScreen ? window.innerWidth : canvas.offsetWidth;
      height = fullScreen ? window.innerHeight : canvas.offsetHeight;
      canvas.width = width;
      canvas.height = height;
      createDots();
    };

    const draw = () => {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);

      for (const dot of dotsRef.current) {
        dot.draw();
      }

      animationRef.current = requestAnimFrame(draw);
    };

    resizeCanvas();
    draw();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [
    dotsNum,
    dotRadius,
    colors,
    dotSpacing,
    speedRange,
    backgroundColor,
    opacity,
    blendMode,
    fullScreen,
  ]);

  return (
    <div
      className={`relative ${fullScreen ? "w-screen h-screen" : ""} ${className}`}
    >
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

export default AnimatedDots;

/* -------------------------------------------------------------------------- */
/* Portal paint curtain — full viewport, bidirectional                        */
/* -------------------------------------------------------------------------- */

export type PaintDirection = "down" | "up";

export type PaintDripCurtainHandle = {
  draw: (progress: number, direction?: PaintDirection) => void;
};

type ColumnAttr = {
  x: number;
  primary: ColorTuple;
  secondary: ColorTuple;
  tertiary: ColorTuple;
  enterDelay: number;
  exitDelay: number;
  speed: number;
  secondaryLag: number;
  tertiaryLag: number;
  secondaryWidth: number;
  tertiaryWidth: number;
};

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function shiftedRgb(color: ColorTuple, travelT: number): [number, number, number] {
  let [type, r, g, b] = color;
  const increment = 255 - Math.round(clamp01(travelT) * 255);

  if (type === "red") r = increment;
  else if (type === "green") g = increment;
  else if (type === "blue") b = increment;

  return [r, g, b];
}

function phaseProgress(
  localT: number,
  delay: number,
  speed: number,
  maxDelay: number,
) {
  const delayNorm = maxDelay <= 0 ? 0 : delay / maxDelay;
  const start = delayNorm * 0.32;
  const raw = clamp01((localT - start) / Math.max(0.0001, 1 - start));
  const shaped = Math.pow(raw, 1 / Math.max(0.55, speed));
  return easeOutCubic(clamp01(shaped));
}

function pickColor(i: number, salt: number) {
  const idx = Math.floor(seeded(i + salt) * DEFAULT_COLORS.length);
  return DEFAULT_COLORS[idx];
}

export const PaintDripCurtain = forwardRef<PaintDripCurtainHandle>(
  function PaintDripCurtain(_props, ref) {
    const [mounted, setMounted] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const colsRef = useRef<ColumnAttr[]>([]);
    const sizeRef = useRef({ width: 0, height: 0, radius: 14 });
    const lastProgressRef = useRef(0);
    const lastDirectionRef = useRef<PaintDirection>("down");

    useEffect(() => {
      setMounted(true);
    }, []);

    const rebuildColumns = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const radius = width < 640 ? 11 : 14;
      const step = radius * 1.7;
      const cols = Math.ceil(width / step) + 3;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      sizeRef.current = { width, height, radius };

      const next: ColumnAttr[] = [];
      for (let i = 0; i < cols; i++) {
        const primary = pickColor(i, 1.1);
        let secondary = pickColor(i, 7.3);
        let tertiary = pickColor(i, 13.9);
        if (secondary === primary) secondary = pickColor(i, 19.2);
        if (tertiary === primary || tertiary === secondary) {
          tertiary = pickColor(i, 23.7);
        }

        next.push({
          x: i * step + radius * 0.1 - step,
          primary,
          secondary,
          tertiary,
          enterDelay: seeded(i + 2.4) * 0.16,
          exitDelay: seeded(i + 5.8) * 0.16,
          speed: 0.84 + seeded(i + 9.2) * 0.4,
          secondaryLag: 0.035 + seeded(i + 11.6) * 0.05,
          tertiaryLag: 0.06 + seeded(i + 15.1) * 0.07,
          secondaryWidth: 0.62 + seeded(i + 17.4) * 0.2,
          tertiaryWidth: 0.38 + seeded(i + 21.8) * 0.22,
        });
      }

      colsRef.current = next;
    };

    const paintDrip = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y0: number,
      y1: number,
      radius: number,
      color: ColorTuple,
      height: number,
    ) => {
      const topY = Math.min(y0, y1);
      const botY = Math.max(y0, y1);
      if (botY - topY < 0.5) return;

      const [r0, g0, b0] = shiftedRgb(color, 0.08);
      const [r1, g1, b1] = shiftedRgb(color, 0.92);
      const gradient = ctx.createLinearGradient(x, 0, x, height);
      gradient.addColorStop(0, `rgba(${r0}, ${g0}, ${b0}, 1)`);
      gradient.addColorStop(0.45, `rgba(${color[1]}, ${color[2]}, ${color[3]}, 1)`);
      gradient.addColorStop(1, `rgba(${r1}, ${g1}, ${b1}, 1)`);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = radius * 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, botY);
      ctx.stroke();
    };

    const hide = (
      wrap: HTMLDivElement,
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
    ) => {
      ctx.clearRect(0, 0, width, height);
      wrap.style.opacity = "0";
      wrap.style.visibility = "hidden";
    };

    const layerExtent = (
      p: number,
      direction: PaintDirection,
      delay: number,
      speed: number,
      isPrimary: boolean,
      top: number,
      bottom: number,
    ): { a: number; b: number } => {
      const span = bottom - top;

      if (direction === "down") {
        if (p <= 0.46) {
          const localT = p / 0.46;
          const t = phaseProgress(localT, delay, speed, 0.16);
          return { a: top, b: top + span * t };
        }
        if (p <= 0.54) {
          if (isPrimary) return { a: top, b: bottom };
          // Keep secondary/tertiary gliding through the solid buffer
          const glide = ((p - 0.46) / 0.08) * 0.18 + 0.9;
          const t = Math.min(1.12, glide);
          return { a: top + span * Math.max(0, t - 1), b: top + span * Math.min(1, t) + span * 0.08 };
        }
        const localT = (p - 0.54) / 0.46;
        const t = phaseProgress(localT, delay, speed, 0.16);
        return { a: top + span * t, b: bottom };
      }

      // direction === "up" — paint rises from bottom
      if (p <= 0.46) {
        const localT = p / 0.46;
        const t = phaseProgress(localT, delay, speed, 0.16);
        return { a: bottom - span * t, b: bottom };
      }
      if (p <= 0.54) {
        if (isPrimary) return { a: top, b: bottom };
        const glide = ((p - 0.46) / 0.08) * 0.18 + 0.9;
        const t = Math.min(1.12, glide);
        return {
          a: bottom - span * Math.min(1, t) - span * 0.08,
          b: bottom - span * Math.max(0, t - 1),
        };
      }
      const localT = (p - 0.54) / 0.46;
      const t = phaseProgress(localT, delay, speed, 0.16);
      // Wipe UP off the top edge: head at top, tail rising from bottom → top
      return { a: top, b: bottom - span * t };
    };

    const draw = (
      progress: number,
      direction: PaintDirection = "down",
    ) => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const p = clamp01(progress);
      lastProgressRef.current = p;
      lastDirectionRef.current = direction;
      const { width, height, radius } = sizeRef.current;
      if (!width || !height) return;

      const top = -radius * 2;
      const bottom = height + radius * 2;

      if (p <= 0.001 || p >= 0.999) {
        hide(wrap, ctx, width, height);
        return;
      }

      wrap.style.visibility = "visible";
      wrap.style.opacity = "1";
      ctx.clearRect(0, 0, width, height);

      for (const col of colsRef.current) {
        const primary = layerExtent(
          p,
          direction,
          col.enterDelay,
          col.speed,
          true,
          top,
          bottom,
        );
        const secondary = layerExtent(
          p,
          direction,
          col.enterDelay + col.secondaryLag,
          col.speed,
          false,
          top,
          bottom,
        );
        const tertiary = layerExtent(
          p,
          direction,
          col.enterDelay + col.tertiaryLag,
          col.speed,
          false,
          top,
          bottom,
        );

        // During wipe phase, secondary/tertiary use exitDelay stagger
        const secondaryWipe =
          p > 0.54
            ? layerExtent(
                p,
                direction,
                col.exitDelay + col.secondaryLag,
                col.speed,
                false,
                top,
                bottom,
              )
            : secondary;
        const tertiaryWipe =
          p > 0.54
            ? layerExtent(
                p,
                direction,
                col.exitDelay + col.tertiaryLag,
                col.speed,
                false,
                top,
                bottom,
              )
            : tertiary;

        paintDrip(
          ctx,
          col.x,
          primary.a,
          primary.b,
          radius,
          col.primary,
          height,
        );
        paintDrip(
          ctx,
          col.x,
          secondaryWipe.a,
          secondaryWipe.b,
          radius * col.secondaryWidth,
          col.secondary,
          height,
        );
        paintDrip(
          ctx,
          col.x + radius * 0.12,
          tertiaryWipe.a,
          tertiaryWipe.b,
          radius * col.tertiaryWidth,
          col.tertiary,
          height,
        );
      }
    };

    useImperativeHandle(ref, () => ({ draw }), []);

    useEffect(() => {
      if (!mounted) return;

      rebuildColumns();
      draw(lastProgressRef.current, lastDirectionRef.current);

      const onResize = () => {
        rebuildColumns();
        draw(lastProgressRef.current, lastDirectionRef.current);
      };

      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mounted]);

    if (!mounted) return null;

    return createPortal(
      <div
        ref={wrapRef}
        className="fixed inset-0 z-[60] w-screen h-screen pointer-events-none"
        style={{ opacity: 0, visibility: "hidden" }}
        aria-hidden
      >
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>,
      document.body,
    );
  },
);
