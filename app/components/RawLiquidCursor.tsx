"use client";

import { useEffect, useRef, useState } from "react";

interface Point {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
}

const COLORS = [
  "#FF0080", // Pink
  "#7928CA", // Purple
  "#0070F3", // Blue
  "#00DFD8", // Cyan
  "#FF4D4D", // Red
  "#FFD700", // Gold
];

export const LiquidCursor = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<Point[]>([]);
  const mouseRef = useRef({ x: 0, y: 0, lastX: 0, lastY: 0, moved: false });
  const rafRef = useRef<number | null>(null);
  const visibleRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const stopLoop = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const addPoint = (x: number, y: number) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 0.5;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];

      pointsRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 1,
        radius: Math.random() * 20 + 10, // Random radius between 10 and 30
        color,
      });
    };

    const animate = () => {
      rafRef.current = null;

      if (!visibleRef.current) {
        pointsRef.current = [];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        mouseRef.current.moved = false;
        return;
      }

      // Clear full frame before drawing active particles
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Add new points if mouse moved
      if (mouseRef.current.moved) {
        const dist = Math.hypot(
          mouseRef.current.x - mouseRef.current.lastX,
          mouseRef.current.y - mouseRef.current.lastY
        );

        // Interpolate points for smooth lines
        if (dist > 0) {
          const steps = Math.min(dist, 20); // Limit steps to avoid lag
          for (let i = 0; i < steps; i += 2) {
            const t = i / steps;
            const x =
              mouseRef.current.lastX +
              (mouseRef.current.x - mouseRef.current.lastX) * t;
            const y =
              mouseRef.current.lastY +
              (mouseRef.current.y - mouseRef.current.lastY) * t;
            // Only add points occasionally to avoid overcrowding
            if (Math.random() > 0.5) addPoint(x, y);
          }
        }

        mouseRef.current.lastX = mouseRef.current.x;
        mouseRef.current.lastY = mouseRef.current.y;
        mouseRef.current.moved = false; // Reset moved flag until next event
      } else {
        // If mouse stopped, we update last position to current to be safe
        mouseRef.current.lastX = mouseRef.current.x;
        mouseRef.current.lastY = mouseRef.current.y;
      }

      // Update and draw points
      for (let i = pointsRef.current.length - 1; i >= 0; i--) {
        const p = pointsRef.current[i];

        p.life -= 0.01; // Decay rate
        p.x += p.vx;
        p.y += p.vy;
        p.radius *= 0.99; // Shrink slightly

        if (p.life <= 0 || p.radius < 0.5) {
          pointsRef.current.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        // Use globalAlpha for fading
        ctx.globalAlpha = p.life;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      if (pointsRef.current.length > 0 || mouseRef.current.moved) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        // Ensure canvas is completely clear before pausing the loop
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const startLoop = () => {
      if (rafRef.current !== null || !visibleRef.current) return;
      rafRef.current = requestAnimationFrame(animate);
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          // Stop loop and clear trails as soon as the Hero leaves view
          stopLoop();
          pointsRef.current = [];
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          mouseRef.current.moved = false;
        }
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    const handleMouseMove = (e: MouseEvent) => {
      if (!visibleRef.current) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Only spawn liquid while the pointer is inside the Hero bounds
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        mouseRef.current.moved = false;
        mouseRef.current.lastX = x;
        mouseRef.current.lastY = y;
        return;
      }

      mouseRef.current.x = x;
      mouseRef.current.y = y;
      mouseRef.current.moved = true;
      startLoop();
    };
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      stopLoop();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-[20] overflow-hidden"
      aria-hidden
    >
      {/* SVG Filter for the Gooey Effect */}
      <svg className="hidden">
        <defs>
          <filter id="liquid-cursor-filter">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="10"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{ filter: "url(#liquid-cursor-filter)" }}
      />
    </div>
  );
};

/** Desktop / fine-pointer only — never mounts on touch/coarse pointers. */
export default function RawLiquidCursor() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (!enabled) return null;
  return <LiquidCursor />;
}
