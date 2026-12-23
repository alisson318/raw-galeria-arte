"use client";

import * as React from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type PaperBurnTransitionProps = {
  /** Content sitting on top of the black paper (e.g. `<Hero />`) that fades out on scroll. */
  overlay: React.ReactNode;
  /** Content underneath revealed as the black paper burns away (e.g. `<HangingGlassGallery />`). */
  children: React.ReactNode;
  /** Scroll track height as a multiple of the sticky viewport height. */
  scrollLength?: number;
  /** Visual tone of the revealed underlay so nav-tone observers follow the background transition. */
  underlayTone?: "dark" | "light";
  className?: string;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const damp = (dt: number, tau: number) => 1 - Math.exp(-dt / tau);

export const chsEaseOut = (t: number) => 1 - Math.pow(1 - t, 3);

export const chsBurn = (t: number) => {
  const p = clamp(t);
  return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2.4) / 2;
};

const PAPER_VERT = [
  "void main() {",
  "  gl_Position = vec4(position.xy, 0.0, 1.0);",
  "}",
].join("\n");

const PAPER_FRAG = [
  "uniform vec2 uRes;",
  "uniform float uProg;",
  "uniform float uDpr;",
  "uniform vec3 uPaper;",
  "float hash(vec2 p) {",
  "  p = fract(p * vec2(123.34, 456.21) + 17.3);",
  "  p += dot(p, p + 45.32);",
  "  return fract(p.x * p.y);",
  "}",
  "float noise(vec2 p) {",
  "  vec2 i = floor(p);",
  "  vec2 f = fract(p);",
  "  vec2 u = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);",
  "}",
  "float fbm(vec2 p) {",
  "  float s = 0.0;",
  "  float a = 0.5;",
  "  float n = 0.0;",
  "  for (int i = 0; i < 6; i++) { s += a * noise(p); n += a; p *= 2.03; a *= 0.5; }",
  "  return s / n;",
  "}",
  "void main() {",
  "  vec2 px = gl_FragCoord.xy;",
  "  float m = min(uRes.x, uRes.y);",
  "  vec2 p = px / m;",
  "  float n = smoothstep(0.26, 0.74, fbm(p * 4.2 + 3.1));",
  "  vec2 q = p * 4.2 + 3.1;",
  "  float ns = smoothstep(0.26, 0.74, (0.5 * noise(q) + 0.25 * noise(q * 2.03) + 0.125 * noise(q * 4.12)) / 0.875);",
  "  float gpx = max(fwidth(ns), 1e-4);",
  "  n += (noise(p * 70.0) - 0.5) * 0.03;",
  "  vec2 c = (px - 0.5 * uRes) / m;",
  "  float d = clamp(length(c * vec2(0.9, 1.25)) * 1.2, 0.0, 1.0);",
  "  float bias = 0.4;",
  "  float t = mix(-0.02, 1.2, uProg);",
  "  float thr = t * (1.0 + bias) - bias * d;",
  "  float k = n - thr;",
  "  float a = smoothstep(-0.004, 0.004, k);",
  "  float px2 = k / gpx;",
  "  float scorch = 1.0 - smoothstep(0.0, 26.0 * uDpr, px2);",
  "  float ember = 1.0 - smoothstep(0.6 * uDpr, 2.2 * uDpr, px2);",
  "  vec3 col = uPaper;",
  "  col += (hash(floor(px)) - 0.5) * 0.02;",
  "  vec2 gp = px / uDpr;",
  "  vec2 gd = abs(fract(gp / 40.0 + 0.5) - 0.5) * 40.0;",
  "  float line = 1.0 - smoothstep(0.0, 0.9, min(gd.x, gd.y));",
  "  col *= 1.0 - line * 0.05;",
  "  col *= 1.0 - 0.07 * smoothstep(0.35, 1.0, length(c));",
  "  col = mix(col, col * 0.32, scorch * scorch * 0.85 * smoothstep(0.0, 0.025, uProg));",
  "  col = mix(col, vec3(1.0, 0.6, 0.28), ember * 0.95 * step(0.001, uProg));",
  "  gl_FragColor = vec4(col, a);",
  "}",
].join("\n");

const PBT_CSS = `
.pbt-root { position: relative; width: 100%; }
.pbt-track { position: relative; width: 100%; }
.pbt-stage {
  position: sticky; top: 0; width: 100%; height: 100svh; overflow: hidden;
  background: #000;
}
.pbt-underlay {
  position: relative; z-index: 1; width: 100%; height: 100%;
}
.pbt-canvas {
  position: absolute; inset: 0; z-index: 10; width: 100%; height: 100%;
  max-width: none; display: block; pointer-events: auto; touch-action: pan-y;
}
.pbt-overlay {
  position: absolute; inset: 0; z-index: 20; width: 100%; height: 100%;
  overflow: hidden; pointer-events: none; will-change: opacity;
  background: #000000;
}
.pbt-root[data-pbt-ready="1"] .pbt-overlay {
  background: transparent;
}
.pbt-overlay > * {
  background: transparent !important;
  min-height: 100% !important;
  height: 100% !important;
  width: 100% !important;
  max-width: 100% !important;
  left: 0 !important;
  margin-left: 0 !important;
  transform: none;
}
.pbt-root[data-pbt-fallback="1"] .pbt-overlay > * {
  background: #000000 !important;
}
`;

function refreshScrollTriggers() {
  void import("gsap/ScrollTrigger")
    .then(({ ScrollTrigger }) => {
      ScrollTrigger.refresh();
    })
    .catch(() => {});
}

export default function PaperBurnTransition({
  overlay,
  children,
  scrollLength = 2.2,
  underlayTone = "dark",
  className,
}: PaperBurnTransitionProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const overlayRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const overlayEl = overlayRef.current;
    if (!root || !track || !stage || !canvas || !overlayEl) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      track.style.height = "100svh";
      canvas.style.visibility = "hidden";
      canvas.style.pointerEvents = "none";
      overlayEl.style.opacity = "0";
      overlayEl.style.visibility = "hidden";
      overlayEl.style.pointerEvents = "none";
      root.setAttribute("data-nav-tone", underlayTone);
      refreshScrollTriggers();
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        premultipliedAlpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      renderer = null;
    }

    const paperScene = new THREE.Scene();
    const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    let paperGeo: THREE.PlaneGeometry | null = null;
    let paperMat: THREE.ShaderMaterial | null = null;

    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
      renderer.setClearColor(0x000000, 0);
      paperGeo = new THREE.PlaneGeometry(2, 2);
      paperMat = new THREE.ShaderMaterial({
        uniforms: {
          uRes: { value: new THREE.Vector2(1, 1) },
          uProg: { value: 0 },
          uDpr: { value: 1 },
          uPaper: { value: new THREE.Vector3(0, 0, 0) },
        },
        vertexShader: PAPER_VERT,
        fragmentShader: PAPER_FRAG,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      paperScene.add(new THREE.Mesh(paperGeo, paperMat));
      root.removeAttribute("data-pbt-fallback");
    } else {
      root.setAttribute("data-pbt-fallback", "1");
      canvas.style.visibility = "hidden";
      canvas.style.pointerEvents = "none";
    }

    let target = 0;
    let p = 0;
    let lastP = -1;
    let dirty = true;
    let visible = true;
    let raf = 0;
    let last = performance.now();

    const layout = () => {
      const r = stage.getBoundingClientRect();
      const W = Math.max(1, r.width);
      const H = Math.max(1, r.height);
      track.style.height = `${H * scrollLength}px`;

      if (renderer && paperMat) {
        const dpr = renderer.getPixelRatio();
        renderer.setSize(W, H, false);
        paperMat.uniforms.uRes.value.set(Math.round(W * dpr), Math.round(H * dpr));
        paperMat.uniforms.uDpr.value = dpr;
      }
      dirty = true;
      refreshScrollTriggers();
    };

    const ro = new ResizeObserver(layout);
    ro.observe(stage);
    layout();

    const readProgress = () => {
      const range = root.offsetHeight - window.innerHeight;
      if (range <= 0) {
        target = 0;
        return;
      }
      const top = root.getBoundingClientRect().top;
      target = clamp(-top / range);
    };

    const st = ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: readProgress,
      onEnter: readProgress,
      onLeave: readProgress,
      onEnterBack: readProgress,
      onLeaveBack: readProgress,
    });
    readProgress();
    p = target;

    let readySent = false;
    const renderCurrent = () => {
      const burn = chsBurn(span(p, 0, 0.9));
      const heroFade = 1 - chsEaseOut(span(p, 0.04, 0.8));
      const finished = burn >= 0.99;

      root.setAttribute(
        "data-nav-tone",
        underlayTone === "light" && burn >= 0.45 ? "light" : "dark",
      );

      overlayEl.style.opacity = finished ? "0" : heroFade.toFixed(3);
      overlayEl.style.visibility = finished || heroFade <= 0.001 ? "hidden" : "visible";
      overlayEl.style.pointerEvents = "none";

      if (renderer && paperMat) {
        if (finished) {
          canvas.style.visibility = "hidden";
          canvas.style.pointerEvents = "none";
        } else {
          canvas.style.visibility = "visible";
          canvas.style.pointerEvents = "auto";
          paperMat.uniforms.uProg.value = burn;
          renderer.clear();
          renderer.render(paperScene, ortho);
        }
        if (!readySent) {
          readySent = true;
          root.setAttribute("data-pbt-ready", "1");
        }
      }
      dirty = false;
      lastP = p;
    };

    // Draw the initial WebGL black paper frame immediately before removing the opaque backdrop.
    renderCurrent();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      p += (target - p) * damp(dt, 0.14);
      if (Math.abs(target - p) < 1e-4) p = target;

      if (dirty || p !== lastP) {
        renderCurrent();
      }

      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(root);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      st.kill();
      root.removeAttribute("data-pbt-ready");
      paperGeo?.dispose();
      paperMat?.dispose();
      paperScene.clear();
      renderer?.dispose();
      refreshScrollTriggers();
    };
  }, [scrollLength, underlayTone]);

  return (
    <div
      ref={rootRef}
      data-nav-tone="dark"
      className={"pbt-root" + (className ? " " + className : "")}
    >
      <style>{PBT_CSS}</style>
      <div
        ref={trackRef}
        className="pbt-track"
        style={{ height: `${scrollLength * 100}svh` }}
      >
        <div ref={stageRef} className="pbt-stage">
          <div className="pbt-underlay">{children}</div>
          <canvas ref={canvasRef} className="pbt-canvas" aria-hidden="true" />
          <div ref={overlayRef} className="pbt-overlay">
            {overlay}
          </div>
        </div>
      </div>
    </div>
  );
}
