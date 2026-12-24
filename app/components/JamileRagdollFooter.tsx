"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Matter from "matter-js";

const SRC_W = 1080;
const SRC_H = 1920;
const COLLIDER = 0.86;
const TOUCH_HIT_RADIUS = 28;
const REDUCED = "(prefers-reduced-motion: reduce)";
const IMPACT_FACE = "/assets/jamile-rig/cabeca-impacto.png";
const IMPACT_FRAMES = 38;
const ART_COUNT = 6;
const LANE_COUNT = 4;
const LANE_OFFSETS = [0, 200, 100, 300] as const;
const ART_CLEARANCE = 110;
const FALL_SPEED_MAX = 8.5;

const PART_FILES = {
  "perna-esq-inferior": "/assets/jamile-rig/perna-esq-inferior2.png",
  "perna-dir-inferior": "/assets/jamile-rig/perna-dir-inferior2.png",
  "perna-esq-superior": "/assets/jamile-rig/perna-esq-superior2.png",
  "perna-dir-superior": "/assets/jamile-rig/perna-dir-superior2.png",
  "braco-esq-inferior": "/assets/jamile-rig/braco-esq-inferior2.png",
  "braco-dir-inferior": "/assets/jamile-rig/braco-dir-inferior2.png",
  "braco-esq-superior": "/assets/jamile-rig/braco-esq-superior2.png",
  "braco-dir-superior": "/assets/jamile-rig/braco-dir-superior2.png",
  tronco: "/assets/jamile-rig/tronco2.png",
  cabeca: "/assets/jamile-rig/cabeca2.png",
} as const;

type RigPart = {
  id: keyof typeof PART_FILES;
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  density: number;
};

// Boxes are the opaque pixel bounds of each slice inside the shared 1080×1920 canvas.
const RIG: RigPart[] = [
  {
    id: "perna-esq-inferior",
    src: PART_FILES["perna-esq-inferior"],
    x: 608,
    y: 1246,
    w: 218,
    h: 651,
    z: 1,
    density: 0.0022,
  },
  {
    id: "perna-dir-inferior",
    src: PART_FILES["perna-dir-inferior"],
    x: 340,
    y: 1260,
    w: 162,
    h: 638,
    z: 1,
    density: 0.0022,
  },
  {
    id: "perna-esq-superior",
    src: PART_FILES["perna-esq-superior"],
    x: 555,
    y: 912,
    w: 184,
    h: 408,
    z: 2,
    density: 0.0024,
  },
  {
    id: "perna-dir-superior",
    src: PART_FILES["perna-dir-superior"],
    x: 355,
    y: 913,
    w: 163,
    h: 395,
    z: 2,
    density: 0.0024,
  },
  {
    id: "braco-esq-inferior",
    src: PART_FILES["braco-esq-inferior"],
    x: 716,
    y: 631,
    w: 156,
    h: 431,
    z: 4,
    density: 0.0014,
  },
  {
    id: "braco-dir-inferior",
    src: PART_FILES["braco-dir-inferior"],
    x: 208,
    y: 633,
    w: 139,
    h: 431,
    z: 4,
    density: 0.0014,
  },
  {
    id: "braco-esq-superior",
    src: PART_FILES["braco-esq-superior"],
    x: 681,
    y: 358,
    w: 103,
    h: 300,
    z: 5,
    density: 0.0016,
  },
  {
    id: "braco-dir-superior",
    src: PART_FILES["braco-dir-superior"],
    x: 273,
    y: 358,
    w: 110,
    h: 305,
    z: 5,
    density: 0.0016,
  },
  {
    id: "tronco",
    src: PART_FILES.tronco,
    x: 337,
    y: 315,
    w: 398,
    h: 633,
    z: 3,
    density: 0.0036,
  },
  {
    id: "cabeca",
    src: PART_FILES.cabeca,
    x: 321,
    y: 7,
    w: 383,
    h: 350,
    z: 6,
    density: 0.0011,
  },
];

const JOINTS: ReadonlyArray<readonly [keyof typeof PART_FILES, keyof typeof PART_FILES, number, number]> = [
  ["cabeca", "tronco", 512, 336],
  ["tronco", "braco-dir-superior", 360, 400],
  ["tronco", "braco-esq-superior", 708, 400],
  ["braco-dir-superior", "braco-dir-inferior", 310, 648],
  ["braco-esq-superior", "braco-esq-inferior", 750, 644],
  ["tronco", "perna-dir-superior", 436, 930],
  ["tronco", "perna-esq-superior", 645, 930],
  ["perna-dir-superior", "perna-dir-inferior", 428, 1284],
  ["perna-esq-superior", "perna-esq-inferior", 673, 1283],
];

const FIG_LEFT = 208;
const FIG_RIGHT = 872;
const FIG_TOP = 7;
const FIG_BOTTOM = 1898;

const LIMB_CATEGORY = 0x0001;
const FRAME_CATEGORY = 0x0002;
const CORE_CATEGORY = 0x0008;

// Real RAW acervo prints. Six rise at a time and cycle through this list.
const RAW_FRAMES: readonly { src: string; ratio: number; title: string }[] = [
  { src: "/assets/acervo/olhos-1.png", ratio: 1, title: "Olhos I" },
  { src: "/assets/acervo/aura-quadriptico.png", ratio: 28.5 / 37.5, title: "Aura" },
  { src: "/assets/acervo/pulso-1.png", ratio: 1, title: "Pulso I" },
  { src: "/assets/acervo/pulso-2.png", ratio: 1, title: "Pulso II" },
  { src: "/assets/acervo/pulso-3.png", ratio: 1, title: "Pulso III" },
  { src: "/assets/acervo/pulso-4.png", ratio: 1, title: "Pulso IV" },
  { src: "/assets/acervo/olhos-2.png", ratio: 1, title: "Olhos II" },
  { src: "/assets/acervo/verte-pantone.png", ratio: 60 / 80, title: "Verte" },
  { src: "/assets/acervo/peach-pantone.png", ratio: 60 / 80, title: "Peach" },
  { src: "/assets/acervo/cubo-blue.png", ratio: 70 / 90, title: "Cubo Blue" },
  { src: "/assets/acervo/silencio-azul.png", ratio: 53 / 63, title: "Silêncio Azul" },
  { src: "/assets/acervo/entre-ondas.png", ratio: 39 / 45, title: "Entre Ondas" },
  { src: "/assets/acervo/spikes-formas.png", ratio: 38 / 52, title: "Spikes" },
  { src: "/assets/acervo/orange-ball.png", ratio: 1, title: "Orange Ball" },
];

type RisingArt = {
  body: Matter.Body;
  el: HTMLDivElement;
  w: number;
  h: number;
  speed: number;
  artIndex: number;
  lastKickFrame: number;
};

type ArtFootprint = {
  body: Matter.Body;
  w: number;
  h: number;
};

const SIZE_BANDS = [
  [95, 125],
  [155, 195],
  [230, 280],
] as const;

function artOuterSize(ratio: number, viewWidth: number) {
  const band = SIZE_BANDS[Math.floor(Math.random() * SIZE_BANDS.length)] ?? SIZE_BANDS[0];
  const maxDim = (band[0] + Math.random() * (band[1] - band[0])) * (viewWidth < 768 ? 0.72 : 1);
  const safeRatio = ratio > 0 ? ratio : 1;
  if (safeRatio >= 1) return { w: maxDim, h: maxDim / safeRatio };
  return { w: maxDim * safeRatio, h: maxDim };
}

function artSpeed() {
  return 2.5 + Math.random() * 2;
}

function artRadius(w: number, h: number) {
  return Math.hypot(w, h) * 0.5;
}

function artTilt() {
  const magnitude = 0.07 + Math.random() * 0.09;
  return Math.random() < 0.5 ? -magnitude : magnitude;
}

function artClear(
  x: number,
  y: number,
  w: number,
  h: number,
  taken: readonly ArtFootprint[],
) {
  const radius = artRadius(w, h);
  return taken.every((other) => {
    const dist = Math.hypot(other.body.position.x - x, other.body.position.y - y);
    return dist > radius + artRadius(other.w, other.h) + ART_CLEARANCE;
  });
}

function findArtSpot(
  w: number,
  h: number,
  taken: readonly ArtFootprint[],
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  slot: number,
  recycle: boolean,
  torso: { x: number; y: number } | null,
) {
  const left = camX + 80;
  const right = Math.max(left + 1, camX + viewW - 80);
  const span = right - left;
  const centers = Array.from({ length: LANE_COUNT }, (_, lane) => left + ((lane + 0.5) / LANE_COUNT) * span);
  const loads = Array.from({ length: LANE_COUNT }, () => 0);

  for (const other of taken) {
    let nearest = 0;
    let nearestDist = Infinity;
    for (let lane = 0; lane < LANE_COUNT; lane += 1) {
      const dist = Math.abs(other.body.position.x - (centers[lane] ?? 0));
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = lane;
      }
    }
    loads[nearest] += 1;
  }

  const order = centers
    .map((_, lane) => lane)
    .sort((a, b) => (loads[a] ?? 0) - (loads[b] ?? 0) || Math.random() - 0.5);

  const blocksTorso = (x: number, y: number) => {
    if (!torso) return false;
    return Math.hypot(torso.x - x, torso.y - y) <= artRadius(w, h) + 96;
  };

  const settle = (x: number, y: number) => {
    let next = y;
    for (let guard = 0; guard < 8; guard += 1) {
      if (artClear(x, next, w, h, taken) && !blocksTorso(x, next)) return next;
      let push = 0;
      const radius = artRadius(w, h);
      for (const other of taken) {
        const dx = other.body.position.x - x;
        const dy = other.body.position.y - next;
        const need = radius + artRadius(other.w, other.h) + ART_CLEARANCE;
        if (Math.hypot(dx, dy) > need) continue;
        const ySep = Math.sqrt(Math.max(0, need * need - dx * dx)) + 16;
        push = Math.max(push, other.body.position.y + ySep - next);
      }
      if (torso && blocksTorso(x, next)) {
        const dx = torso.x - x;
        const need = artRadius(w, h) + 96;
        const ySep = Math.sqrt(Math.max(0, need * need - dx * dx)) + 16;
        push = Math.max(push, torso.y + ySep - next);
      }
      if (push < 4) return null;
      next += push;
    }
    return null;
  };

  let fallback: { x: number; y: number } | null = null;
  for (const lane of order) {
    const laneOffset = LANE_OFFSETS[lane] ?? 0;
    const load = loads[lane] ?? 0;
    const baseY = recycle
      ? camY + viewH + 140 + laneOffset
      : camY + viewH * 0.16 + laneOffset * 0.7 + load * (viewH * 0.46);
    const jitter = (Math.random() - 0.5) * 36;
    const minX = camX + Math.min(viewW * 0.46, w / 2 + 18);
    const maxX = camX + viewW - Math.min(viewW * 0.46, w / 2 + 18);
    const x = Math.max(minX, Math.min(maxX, (centers[lane] ?? left) + jitter));
    const y = settle(x, baseY);
    if (y === null) continue;
    if (!fallback) fallback = { x, y };
    if (y - baseY <= Math.max(420, viewH * 0.75)) return { x, y };
  }

  if (fallback) return fallback;

  const lane = order[0] ?? slot % LANE_COUNT;
  const laneOffset = LANE_OFFSETS[lane] ?? 0;
  return {
    x: centers[lane] ?? (left + right) / 2,
    y: camY + viewH + 140 + laneOffset + (slot + 1) * (artRadius(w, h) * 2 + ART_CLEARANCE),
  };
}

export default function JamileRagdollFooter() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRefs = useRef<Record<string, HTMLImageElement | null>>({});
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || nearViewport) return;

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNearViewport(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    preloadObserver.observe(stage);

    return () => {
      preloadObserver.disconnect();
    };
  }, [nearViewport]);

  useLayoutEffect(() => {
    if (!nearViewport) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const impactPreload = new Image();
    impactPreload.src = IMPACT_FACE;

    const reduced = window.matchMedia(REDUCED).matches;
    let disposed = false;
    let resizeFrame = 0;
    let stopWorld = () => {};

    const build = () => {
      stopWorld();
      if (disposed) return;

      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (width < 2 || height < 2) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext("2d");

      const torso = RIG.find((part) => part.id === "tronco");
      if (!torso) return;
      const torsoCx = torso.x + torso.w / 2;
      const torsoCy = torso.y + torso.h / 2;
      const targetHeight = width >= 768 ? 345 : 265;
      const targetX = width * 0.5;
      const targetY = height * 0.42;
      const margin = 24;
      const scale = Math.min(
        targetHeight / (FIG_BOTTOM - FIG_TOP),
        ((width - margin * 2) * 0.94) / (FIG_RIGHT - FIG_LEFT),
      );
      if (!(scale > 0.02) || !Number.isFinite(scale)) return;

      const originX = targetX - torsoCx * scale;
      const originY = targetY - torsoCy * scale;
      const toX = (sx: number) => originX + sx * scale;
      const toY = (sy: number) => originY + sy * scale;

      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 0.55, scale: 0.001 },
        enableSleeping: false,
        positionIterations: 12,
        velocityIterations: 8,
      });
      engine.gravity.x = 0;
      engine.gravity.y = 0.55;

      const bodies: Record<string, Matter.Body> = {};
      const bodyHalfExtents: Record<string, { hw: number; hh: number }> = {};
      for (const part of RIG) {
        const cx = part.x + part.w / 2;
        const cy = part.y + part.h / 2;
        const bw = Math.max(8, part.w * scale * COLLIDER);
        const bh = Math.max(8, part.h * scale * COLLIDER);
        bodyHalfExtents[part.id] = { hw: bw * 0.5, hh: bh * 0.5 };
        const body = Matter.Bodies.rectangle(
          toX(cx),
          toY(cy),
          bw,
          bh,
          {
            density: part.density,
            friction: 0.85,
            frictionStatic: 0.95,
            frictionAir: part.id === "tronco" ? 0.022 : 0.018,
            restitution: 0.04,
            chamfer: { radius: Math.min(8, part.w * scale * 0.08) },
            label: part.id,
            collisionFilter: {
              group: -1,
              category: part.id === "tronco" || part.id === "cabeca" ? CORE_CATEGORY : LIMB_CATEGORY,
              mask: 0xffffffff,
            },
          },
        );
        bodies[part.id] = body;
      }

      const constraints = JOINTS.map(([a, b, sx, sy]) => {
        const bodyA = bodies[a];
        const bodyB = bodies[b];
        if (!bodyA || !bodyB) return null;
        const jx = toX(sx);
        const jy = toY(sy);
        return Matter.Constraint.create({
          bodyA,
          bodyB,
          pointA: { x: jx - bodyA.position.x, y: jy - bodyA.position.y },
          pointB: { x: jx - bodyB.position.x, y: jy - bodyB.position.y },
          stiffness: 0.82,
          damping: 0.18,
          length: 0,
        });
      }).filter((constraint): constraint is Matter.Constraint => constraint !== null);

      const troncoSpawn = bodies.tronco;
      if (!troncoSpawn) {
        Matter.World.clear(engine.world, false);
        Matter.Engine.clear(engine);
        return;
      }
      let camX = troncoSpawn.position.x - width * 0.5;
      let camY = troncoSpawn.position.y - height * 0.45;

      const arts: RisingArt[] = [];
      let artCursor = 0;
      let impactFaceTimer = 0;
      let pendingSpin = 0;
      let simFrame = 0;
      let bumper: { x: number; y: number; spin: number; frame: number } | null = null;
      let dragConstraint: Matter.Constraint | null = null;
      let dragPointerId: number | null = null;
      let dragTouchId: number | null = null;
      const watched: HTMLImageElement[] = [];

      const paintSlot = (el: HTMLDivElement, spec: (typeof RAW_FRAMES)[number], box: { w: number; h: number }, slot: number) => {
        const img = el.querySelector("img");
        const title = el.querySelector("p");
        if (img) img.src = spec.src;
        if (title) title.textContent = spec.title;
        el.style.width = `${box.w}px`;
        el.style.height = `${box.h}px`;
        el.dataset.art = spec.src;
        el.style.zIndex = slot % 2 === 0 ? "0" : "8";
        el.style.visibility = "hidden";
      };

      const fitArtBody = (body: Matter.Body, w: number, h: number) => {
        const bw = Math.max(8, body.bounds.max.x - body.bounds.min.x);
        const bh = Math.max(8, body.bounds.max.y - body.bounds.min.y);
        const sx = w / bw;
        const sy = h / bh;
        if (Math.abs(sx - 1) > 0.03 || Math.abs(sy - 1) > 0.03) {
          Matter.Body.scale(body, sx, sy);
        }
      };

      const placeArt = (art: RisingArt, x: number, y: number) => {
        Matter.Body.setAngle(art.body, 0);
        fitArtBody(art.body, art.w, art.h);
        Matter.Body.setPosition(art.body, { x, y });
        Matter.Body.setAngle(art.body, artTilt());
        Matter.Body.setAngularVelocity(art.body, 0);
        Matter.Body.setVelocity(art.body, { x: 0, y: -art.speed });
        art.lastKickFrame = -100;
      };

      if (!reduced) {
        for (let slot = 0; slot < ART_COUNT; slot += 1) {
          const el = slotRefs.current[slot];
          if (!el) continue;
          const artIndex = artCursor % RAW_FRAMES.length;
          artCursor += 1;
          const spec = RAW_FRAMES[artIndex];
          if (!spec) continue;
          const box = artOuterSize(spec.ratio, width);
          const speed = artSpeed();
          const spot = findArtSpot(box.w, box.h, arts, camX, camY, width, height, slot, false, troncoSpawn.position);
          paintSlot(el, spec, box, slot);
          const body = Matter.Bodies.rectangle(spot.x, spot.y, box.w, box.h, {
            isStatic: true,
            friction: 0,
            frictionStatic: 0,
            restitution: 1.05,
            chamfer: { radius: Math.min(10, box.w * 0.05) },
            label: `frame-${slot}`,
            collisionFilter: {
              category: FRAME_CATEGORY,
              mask: LIMB_CATEGORY | CORE_CATEGORY,
            },
          });
          const art: RisingArt = { body, el, w: box.w, h: box.h, speed, artIndex, lastKickFrame: -100 };
          placeArt(art, spot.x, spot.y);
          arts.push(art);
        }
      } else {
        slotRefs.current.forEach((el) => {
          if (el) el.style.visibility = "hidden";
        });
      }

      const recycle = (art: RisingArt) => {
        const spec = RAW_FRAMES[artCursor % RAW_FRAMES.length];
        artCursor += 1;
        if (!spec) return;
        const box = artOuterSize(spec.ratio, width);
        const slot = arts.indexOf(art);
        art.artIndex = (artCursor - 1) % RAW_FRAMES.length;
        art.w = box.w;
        art.h = box.h;
        art.speed = artSpeed();
        paintSlot(art.el, spec, box, slot);
        const spot = findArtSpot(
          box.w,
          box.h,
          arts.filter((item) => item !== art),
          camX,
          camY,
          width,
          height,
          Math.max(0, slot),
          true,
          bodies.tronco?.position ?? null,
        );
        placeArt(art, spot.x, spot.y);
      };

      Matter.Composite.add(engine.world, [
        ...Object.values(bodies),
        ...constraints,
        ...arts.map((art) => art.body),
      ]);

      const drawCover = (
        context: CanvasRenderingContext2D,
        img: HTMLImageElement,
        x: number,
        y: number,
        w: number,
        h: number,
      ) => {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (iw <= 0 || ih <= 0 || w <= 0 || h <= 0) return;
        const cover = Math.max(w / iw, h / ih);
        const sw = w / cover;
        const sh = h / cover;
        context.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
      };

      const drawArt = (context: CanvasRenderingContext2D, art: RisingArt) => {
        const { body, el, w, h } = art;
        const img = el.querySelector("img");
        const title = (el.querySelector("p")?.textContent ?? "").toUpperCase();
        context.save();
        context.translate(body.position.x, body.position.y);
        context.rotate(body.angle);
        context.shadowColor = "rgba(0,0,0,0.45)";
        context.shadowBlur = 28;
        context.shadowOffsetY = 16;
        context.fillStyle = "#f3f0e8";
        context.fillRect(-w / 2, -h / 2, w, h);
        context.shadowColor = "transparent";
        context.shadowBlur = 0;
        context.shadowOffsetY = 0;
        const padX = 7;
        const padTop = 7;
        const padBot = 6;
        const imgX = -w / 2 + padX;
        const imgY = -h / 2 + padTop;
        const imgW = Math.max(1, w - padX * 2);
        const imgH = Math.max(1, h - padTop - padBot - 14);
        context.fillStyle = "#d4d4d4";
        context.fillRect(imgX, imgY, imgW, imgH);
        if (img && img.complete && img.naturalWidth > 0) {
          context.save();
          context.beginPath();
          context.rect(imgX, imgY, imgW, imgH);
          context.clip();
          drawCover(context, img, imgX, imgY, imgW, imgH);
          context.restore();
        }
        context.fillStyle = "#404040";
        context.font = "7px sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(title, 0, h / 2 - padBot - 4, Math.max(8, w - 12));
        context.restore();
      };

      const drawPart = (context: CanvasRenderingContext2D, part: RigPart) => {
        const body = bodies[part.id];
        const el = imgRefs.current[part.id];
        if (!body) return;
        const useImpact =
          part.id === "cabeca" && impactFaceTimer > 0 && impactPreload.complete && impactPreload.naturalWidth > 0;
        const source = useImpact ? impactPreload : el;
        if (!source || !source.complete || source.naturalWidth <= 0) return;
        const ox = (part.x + part.w / 2) * scale;
        const oy = (part.y + part.h / 2) * scale;
        context.save();
        context.translate(body.position.x, body.position.y);
        context.rotate(body.angle);
        context.drawImage(source, -ox, -oy, SRC_W * scale, SRC_H * scale);
        context.restore();
      };

      const place = () => {
        const troncoNow = bodies.tronco;
        if (troncoNow) {
          const targetCamX = troncoNow.position.x - width * 0.5;
          const targetCamY = troncoNow.position.y - height * 0.45;
          camX += (targetCamX - camX) * 0.08;
          camY += (targetCamY - camY) * 0.08;
        }

        const face = imgRefs.current.cabeca;
        if (face) {
          const next = impactFaceTimer > 0 ? IMPACT_FACE : PART_FILES.cabeca;
          if (face.getAttribute("src") !== next) face.setAttribute("src", next);
        }

        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.save();
        ctx.translate(-camX, -camY);
        for (let index = 0; index < arts.length; index += 1) {
          const art = arts[index];
          if (art && index % 2 === 0) drawArt(ctx, art);
        }
        for (const part of [...RIG].sort((a, b) => a.z - b.z)) drawPart(ctx, part);
        for (let index = 0; index < arts.length; index += 1) {
          const art = arts[index];
          if (art && index % 2 === 1) drawArt(ctx, art);
        }
        ctx.restore();
      };

      place();

      const runner = Matter.Runner.create();
      let running = false;

      const play = () => {
        if (reduced || disposed || running) return;
        running = true;
        Matter.Runner.run(runner, engine);
      };

      let pointerScreenX = 0;
      let pointerScreenY = 0;

      const clientToWorld = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width > 0 ? width / rect.width : 1;
        const scaleY = rect.height > 0 ? height / rect.height : 1;
        pointerScreenX = clientX;
        pointerScreenY = clientY;
        const worldX = (clientX - rect.left) * scaleX + camX;
        const worldY = (clientY - rect.top) * scaleY + camY;
        return { x: worldX, y: worldY };
      };

      const findRagdollBody = (pos: { x: number; y: number }, tolerance: number) => {
        const bodyList = Object.values(bodies);
        const exactHits = Matter.Query.point(bodyList, pos);
        const exactBody = exactHits[exactHits.length - 1];
        if (exactBody) {
          return {
            body: exactBody,
            pointB: { x: pos.x - exactBody.position.x, y: pos.y - exactBody.position.y },
          };
        }
        if (tolerance <= 0) return null;

        let bestBody: Matter.Body | null = null;
        let bestDist = tolerance;
        let bestPointB = { x: 0, y: 0 };

        for (const body of bodyList) {
          const ext = bodyHalfExtents[body.label];
          if (!ext) continue;
          const dx = pos.x - body.position.x;
          const dy = pos.y - body.position.y;
          const cos = Math.cos(-body.angle);
          const sin = Math.sin(-body.angle);
          const localX = dx * cos - dy * sin;
          const localY = dx * sin + dy * cos;
          const clampedX = Math.max(-ext.hw, Math.min(ext.hw, localX));
          const clampedY = Math.max(-ext.hh, Math.min(ext.hh, localY));
          const dist = Math.hypot(localX - clampedX, localY - clampedY);
          if (dist <= bestDist) {
            bestDist = dist;
            bestBody = body;
            const worldCos = Math.cos(body.angle);
            const worldSin = Math.sin(body.angle);
            bestPointB = {
              x: clampedX * worldCos - clampedY * worldSin,
              y: clampedX * worldSin + clampedY * worldCos,
            };
          }
        }

        return bestBody ? { body: bestBody, pointB: bestPointB } : null;
      };

      let windowDragListenersAttached = false;
      const attachWindowDragListeners = () => {
        if (windowDragListenersAttached) return;
        windowDragListenersAttached = true;
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", releaseDrag, true);
        window.addEventListener("pointercancel", releaseDrag, true);
        window.addEventListener("mouseup", releaseDrag, true);
        window.addEventListener("blur", releaseDrag);
      };
      const detachWindowDragListeners = () => {
        if (!windowDragListenersAttached) return;
        windowDragListenersAttached = false;
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", releaseDrag, true);
        window.removeEventListener("pointercancel", releaseDrag, true);
        window.removeEventListener("mouseup", releaseDrag, true);
        window.removeEventListener("blur", releaseDrag);
      };

      let windowTouchListenersAttached = false;
      const attachWindowTouchListeners = () => {
        if (windowTouchListenersAttached) return;
        windowTouchListenersAttached = true;
        window.addEventListener("touchmove", onTouchMove, { passive: false });
        window.addEventListener("touchend", onTouchEnd, true);
        window.addEventListener("touchcancel", onTouchEnd, true);
        window.addEventListener("blur", releaseDrag);
      };
      const detachWindowTouchListeners = () => {
        if (!windowTouchListenersAttached) return;
        windowTouchListenersAttached = false;
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", onTouchEnd, true);
        window.removeEventListener("touchcancel", onTouchEnd, true);
        window.removeEventListener("blur", releaseDrag);
      };

      const releaseDrag = (event?: Event) => {
        void event;
        detachWindowDragListeners();
        detachWindowTouchListeners();
        canvas.style.touchAction = "";
        dragPointerId = null;
        dragTouchId = null;
        if (!dragConstraint) return;
        impactFaceTimer = IMPACT_FRAMES;
        Matter.Composite.remove(engine.world, dragConstraint);
        dragConstraint = null;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        if (dragConstraint && e.pointerType === "mouse" && e.buttons === 0) {
          releaseDrag(e);
          return;
        }
        if (!dragConstraint) return;
        if (dragPointerId !== null && e.pointerId !== dragPointerId) return;
        if (e.cancelable) e.preventDefault();
        const pos = clientToWorld(e.clientX, e.clientY);
        if (dragConstraint.pointA) {
          dragConstraint.pointA.x = pos.x;
          dragConstraint.pointA.y = pos.y;
        }
      };

      const onPointerDown = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        if (dragConstraint) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        const pos = clientToWorld(event.clientX, event.clientY);
        const hit = findRagdollBody(pos, 0);
        if (!hit) return;
        if (event.cancelable) event.preventDefault();
        play();
        impactFaceTimer = IMPACT_FRAMES;
        dragPointerId = event.pointerId;
        dragConstraint = Matter.Constraint.create({
          pointA: { x: pos.x, y: pos.y },
          bodyB: hit.body,
          pointB: hit.pointB,
          stiffness: 0.18,
          damping: 0.12,
          length: 0,
          render: { visible: false },
        });
        Matter.Composite.add(engine.world, dragConstraint);
        attachWindowDragListeners();
      };

      const onTouchStart = (event: TouchEvent) => {
        if (dragConstraint) return;
        const touch = event.changedTouches[0];
        if (!touch) return;
        const pos = clientToWorld(touch.clientX, touch.clientY);
        const hit = findRagdollBody(pos, TOUCH_HIT_RADIUS);
        if (!hit) return;
        if (event.cancelable) event.preventDefault();
        canvas.style.touchAction = "none";
        play();
        impactFaceTimer = IMPACT_FRAMES;
        dragTouchId = touch.identifier;
        dragConstraint = Matter.Constraint.create({
          pointA: { x: pos.x, y: pos.y },
          bodyB: hit.body,
          pointB: hit.pointB,
          stiffness: 0.18,
          damping: 0.12,
          length: 0,
          render: { visible: false },
        });
        Matter.Composite.add(engine.world, dragConstraint);
        attachWindowTouchListeners();
      };

      const onTouchMove = (event: TouchEvent) => {
        if (!dragConstraint || dragTouchId === null) return;
        const touch = Array.from(event.touches).find((item) => item.identifier === dragTouchId);
        if (!touch) return;
        if (event.cancelable) event.preventDefault();
        const pos = clientToWorld(touch.clientX, touch.clientY);
        if (dragConstraint.pointA) {
          dragConstraint.pointA.x = pos.x;
          dragConstraint.pointA.y = pos.y;
        }
      };

      const onTouchEnd = (event: TouchEvent) => {
        if (dragTouchId === null) return;
        const stillActive = Array.from(event.touches).some((item) => item.identifier === dragTouchId);
        if (!stillActive) releaseDrag(event);
      };

      const wind = () => {
        simFrame += 1;
        if (dragConstraint?.pointA && (dragPointerId !== null || dragTouchId !== null)) {
          const rect = canvas.getBoundingClientRect();
          const scaleX = rect.width > 0 ? width / rect.width : 1;
          const scaleY = rect.height > 0 ? height / rect.height : 1;
          dragConstraint.pointA.x = (pointerScreenX - rect.left) * scaleX + camX;
          dragConstraint.pointA.y = (pointerScreenY - rect.top) * scaleY + camY;
        }

        const tronco = bodies.tronco;
        if (tronco && !dragConstraint && Math.abs(tronco.angularVelocity) < 0.015) {
          const t = engine.timing.timestamp * 0.001;
          const totalMass = Object.values(bodies).reduce((sum, body) => sum + body.mass, 0);
          Matter.Body.applyForce(tronco, tronco.position, {
            x: Math.sin(t * 0.55) * totalMass * 0.000002,
            y: Math.sin(t * 0.83 + 0.6) * totalMass * 0.00000055,
          });
        }

        if (impactFaceTimer > 0) impactFaceTimer -= 1;

        for (const art of arts) {
          const x = art.body.position.x;
          const y = art.body.position.y;
          const outside =
            y < camY - 320 || x < camX - 420 || x > camX + width + 420 || y > camY + height + 520;
          if (outside) {
            recycle(art);
            continue;
          }
          let nextY = y - art.speed;
          const radius = artRadius(art.w, art.h);
          for (const other of arts) {
            if (other === art) continue;
            const dx = other.body.position.x - x;
            const need = radius + artRadius(other.w, other.h) + ART_CLEARANCE;
            if (Math.abs(dx) >= need) continue;
            const ySep = Math.sqrt(Math.max(0, need * need - dx * dx));
            const limit = other.body.position.y + ySep + 2;
            if (other.body.position.y < y && nextY < limit) nextY = limit;
          }
          if (nextY > y) nextY = y;
          Matter.Body.setPosition(art.body, { x, y: nextY });
          Matter.Body.setVelocity(art.body, { x: 0, y: -(y - nextY) });
        }
      };

      const eachArtContact = (
        event: Matter.IEventCollision<Matter.Engine>,
        onArt: (frameBody: Matter.Body) => void,
      ) => {
        const seen = new Set<number>();
        for (const pair of event.pairs) {
          const frameBody = pair.bodyA.label.startsWith("frame-")
            ? pair.bodyA
            : pair.bodyB.label.startsWith("frame-")
              ? pair.bodyB
              : null;
          if (!frameBody || seen.has(frameBody.id)) continue;
          const other = frameBody === pair.bodyA ? pair.bodyB : pair.bodyA;
          if (!other || !bodies[other.label]) continue;
          seen.add(frameBody.id);
          onArt(frameBody);
        }
      };

      const repelFromArt = (frameBody: Matter.Body) => {
        const tronco = bodies.tronco;
        if (!tronco) return;
        const art = arts.find((item) => item.body.id === frameBody.id);
        if (!art) return;
        if (simFrame - art.lastKickFrame < 8) return;
        art.lastKickFrame = simFrame;

        // Compute direction away from artwork center toward tronco
        const dx = tronco.position.x - art.body.position.x;
        const dy = tronco.position.y - art.body.position.y;
        const pushDirX = dx >= 0 ? 1 : -1;
        const isAbove = dy < 0;

        // Crisp diagonal repulsion so she immediately ricochets off instead of resting on top
        const kickX = pushDirX * (isAbove ? 5.5 : 4.2);
        const kickY = isAbove ? -4.8 : 2.5;
        const velocity = {
          x: Math.max(-10, Math.min(10, tronco.velocity.x * 0.5 + kickX)),
          y: Math.max(-9, Math.min(9, kickY)),
        };
        const spin = tronco.angularVelocity * 0.6 + pushDirX * 0.11;
        Matter.Body.setVelocity(tronco, velocity);
        Matter.Body.setAngularVelocity(tronco, spin);
        // collisionStart is overwritten by the solver; collisionActive sticks. Keep the ricochet either way.
        bumper = { x: velocity.x, y: velocity.y, spin, frame: simFrame };
      };

      const onCollide = (event: Matter.IEventCollision<Matter.Engine>) => {
        const tronco = bodies.tronco;
        if (!tronco) return;
        eachArtContact(event, (frameBody) => {
          impactFaceTimer = IMPACT_FRAMES;
          const side = Math.sign(tronco.position.x - frameBody.position.x) || 1;
          pendingSpin += side * (0.05 + Math.random() * 0.04);
          repelFromArt(frameBody);
        });
        pendingSpin = Math.max(-0.16, Math.min(0.16, pendingSpin));
      };

      const onCollideActive = (event: Matter.IEventCollision<Matter.Engine>) => {
        eachArtContact(event, (frameBody) => {
          repelFromArt(frameBody);
        });
      };

      const afterUpdate = () => {
        const cabeca = bodies.cabeca;
        const tronco = bodies.tronco;
        if (cabeca && tronco) {
          let angleDiff = tronco.angle - cabeca.angle;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          // Clamp max head tilt and pull smoothly back toward torso angle.
          let targetAngVel = cabeca.angularVelocity * 0.82 + angleDiff * 0.14;
          const maxTilt = 1.15;
          if (angleDiff > maxTilt) targetAngVel = Math.max(targetAngVel, 0.16);
          if (angleDiff < -maxTilt) targetAngVel = Math.min(targetAngVel, -0.16);
          Matter.Body.setAngularVelocity(cabeca, targetAngVel);
        }

        if (pendingSpin !== 0 && tronco) {
          const current = Matter.Body.getAngularVelocity(tronco);
          Matter.Body.setAngularVelocity(tronco, current + pendingSpin);
          pendingSpin = 0;
        }

        if (tronco && tronco.velocity.y > FALL_SPEED_MAX) {
          Matter.Body.setVelocity(tronco, { x: tronco.velocity.x, y: FALL_SPEED_MAX });
        }

        if (tronco && !dragConstraint) {
          let upright = -tronco.angle;
          while (upright > Math.PI) upright -= Math.PI * 2;
          while (upright < -Math.PI) upright += Math.PI * 2;
          if (Math.abs(upright) > 0.4) {
            const current = Matter.Body.getAngularVelocity(tronco);
            Matter.Body.setAngularVelocity(tronco, current * 0.9 + upright * 0.028);
          } else if (Math.abs(tronco.angularVelocity) < 0.015) {
            const t = engine.timing.timestamp * 0.001;
            const sway = Math.sin(t * 0.9) * 0.0065 + Math.sin(t * 0.34 + 0.7) * 0.0035;
            Matter.Body.setAngularVelocity(tronco, sway);
          }
        }

        if (bumper && bumper.frame === simFrame && tronco) {
          Matter.Body.setVelocity(tronco, { x: bumper.x, y: bumper.y });
          Matter.Body.setAngularVelocity(tronco, bumper.spin);
          bumper = null;
        }

        place();
      };

      Matter.Events.on(engine, "beforeUpdate", wind);
      Matter.Events.on(engine, "collisionStart", onCollide);
      Matter.Events.on(engine, "collisionActive", onCollideActive);
      Matter.Events.on(engine, "afterUpdate", afterUpdate);

      if (!reduced) {
        canvas.addEventListener("pointerdown", onPointerDown);
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerup", releaseDrag);
        canvas.addEventListener("pointercancel", releaseDrag);
        canvas.addEventListener("mouseup", releaseDrag);
        canvas.addEventListener("blur", releaseDrag);
        canvas.addEventListener("touchstart", onTouchStart, { passive: false });
        canvas.addEventListener("touchmove", onTouchMove, { passive: false });
        canvas.addEventListener("touchend", onTouchEnd);
        canvas.addEventListener("touchcancel", onTouchEnd);
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          if (visible) play();
          else if (running) {
            running = false;
            Matter.Runner.stop(runner);
          }
        },
        { threshold: 0.42 },
      );
      observer.observe(stage);

      const onImageLoad = () => {
        if (!disposed && !running) place();
      };
      const watch = (img: HTMLImageElement | null) => {
        if (!img || watched.includes(img)) return;
        img.addEventListener("load", onImageLoad);
        watched.push(img);
      };
      watch(impactPreload);
      for (const img of Object.values(imgRefs.current)) watch(img);
      for (const art of arts) watch(art.el.querySelector("img"));

      stopWorld = () => {
        for (const img of watched) img.removeEventListener("load", onImageLoad);
        observer.disconnect();
        Matter.Events.off(engine, "beforeUpdate", wind);
        Matter.Events.off(engine, "collisionStart", onCollide);
        Matter.Events.off(engine, "collisionActive", onCollideActive);
        Matter.Events.off(engine, "afterUpdate", afterUpdate);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", releaseDrag);
        canvas.removeEventListener("pointercancel", releaseDrag);
        canvas.removeEventListener("mouseup", releaseDrag);
        canvas.removeEventListener("blur", releaseDrag);
        canvas.removeEventListener("touchstart", onTouchStart);
        canvas.removeEventListener("touchmove", onTouchMove);
        canvas.removeEventListener("touchend", onTouchEnd);
        canvas.removeEventListener("touchcancel", onTouchEnd);
        detachWindowDragListeners();
        detachWindowTouchListeners();
        canvas.style.touchAction = "";
        if (running) Matter.Runner.stop(runner);
        Matter.World.clear(engine.world, false);
        Matter.Engine.clear(engine);
        running = false;
      };
    };

    build();

    const onResize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(build);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stage);

    return () => {
      disposed = true;
      cancelAnimationFrame(resizeFrame);
      resizeObserver.disconnect();
      stopWorld();
    };
  }, [nearViewport]);

  return (
    <footer
      id="contato"
      className="relative h-screen min-h-[680px] scroll-mt-24 overflow-hidden border-t border-white/15 bg-black text-white"
    >
      <div id="jamile-ragdoll" ref={stageRef} className="absolute inset-0 h-full w-full">
        {RIG.map((part) => (
          <img
            key={part.id}
            ref={(node) => {
              imgRefs.current[part.id] = node;
            }}
            src={nearViewport ? part.src : undefined}
            alt=""
            draggable={false}
            aria-hidden
            className="pointer-events-none invisible absolute top-0 left-0 max-w-none select-none"
          />
        ))}
        {Array.from({ length: ART_COUNT }, (_, slot) => (
          <div
            key={slot}
            ref={(node) => {
              slotRefs.current[slot] = node;
            }}
            data-slot={slot}
            aria-hidden
            className="invisible pointer-events-none absolute top-0 left-0"
          >
            <div className="flex h-full w-full flex-col bg-[#f3f0e8] p-[7px] pb-[6px] shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
              <div className="relative min-h-0 flex-1 overflow-hidden bg-neutral-300">
                <img alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <p className="mt-[5px] truncate text-center text-[7px] leading-none tracking-[0.14em] text-neutral-700 uppercase" />
            </div>
          </div>
        ))}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full select-none"
          aria-label="Jamile Elias, boneca articulada. Arraste para interagir."
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 pt-24 select-none">
        <div className="mx-auto w-full max-w-7xl px-6 md:px-8 lg:px-16">
          <p className="text-[11px] tracking-[0.28em] text-zinc-400 uppercase">MARINGÁ · PR</p>
          <h2 className="mt-4 whitespace-nowrap text-[clamp(2.2rem,11vw,3.4rem)] leading-none font-medium tracking-tight md:text-8xl">ATÉ LOGO.</h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-zinc-400">
            Curadoria autoral, obras originais e projetos sob medida.
          </p>
          <p className="mt-10 text-[10px] tracking-[0.22em] text-zinc-500 uppercase">ARRASTE A JAMILE</p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-7xl flex-col gap-2 px-8 py-6 text-[10px] tracking-[0.18em] text-zinc-500 uppercase select-none sm:flex-row sm:items-center sm:justify-between lg:px-16">
        <span>© 2026 RAW Galeria de Arte</span>
        <span>Jamile Elias</span>
      </div>
    </footer>
  );
}
