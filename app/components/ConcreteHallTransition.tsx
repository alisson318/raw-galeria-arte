"use client";

import * as React from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ARTWORKS } from "../acervo/prints-data";
import {
  createGalleryPortalDoors,
  type PortalDoorInstance,
} from "./createGalleryPortalDoors";
import { DoorWalkthroughController } from "./doorWalkthroughController";

gsap.registerPlugin(ScrollTrigger);

export type HallWork = {
  src: string;
  title: string;
  caption: string;
  alt: string;
  aspectRatio: number;
};

export type ConcreteHallTransitionProps = {
  children?: React.ReactNode;
  /** Hall flight length as a multiple of the sticky viewport height. */
  scrollLength?: number;
  className?: string;
};

const HALL_BG = "#EDE5DA";
const WALL_LETTER = "#1A1816";
const WALL_LETTER_EYEBROW = "#3A3530";
const WALL_LETTER_TEX = { w: 3072, h: 1152 };
const MURAL_SRC = "/mural-jamile.png";

/** Warm gallery off-whites matching the architectural reference. */
const TONE = {
  wall: "#F5EFE6",
  jamb: "#EBE3D7",
  ceil: "#EDE5DA",
  pillar: "#EFE8DE",
  frame: "#B8A990",
  mat: "#F4F1EA",
} as const;

const pickHallWork = (id: string): HallWork => {
  const a = ARTWORKS.find((w) => w.id === id)!;
  return {
    src: a.images[0],
    title: a.title,
    caption: `${a.artist} · ${a.technique}`,
    alt: a.description,
    aspectRatio: a.aspectRatio,
  };
};

const pulsoPanel = (
  file: "pulso-1.png" | "pulso-2.png" | "pulso-3.png" | "pulso-4.png",
  title: string,
): HallWork => {
  const a = ARTWORKS.find((w) => w.id === "pulso")!;
  return {
    src: `/assets/acervo/${file}`,
    title,
    caption: `${a.artist} · ${a.technique}`,
    alt: a.description,
    aspectRatio: a.aspectRatio,
  };
};

type SalonHang = {
  work: HallWork;
  z: number;
  y: number;
  printH: number;
};

const CORRIDOR_LEFT_HANGS: SalonHang[] = [
  // Bloco 1 (z = -16.0)
  { work: pickHallWork("cubo-blue"), z: -16.0, y: 3.5, printH: 1.72 },
  { work: pulsoPanel("pulso-1.png", "Pulso I"), z: -16.0, y: 1.5, printH: 0.92 },
  // Bloco 2 (z = -21.8)
  { work: pickHallWork("olhos-2"), z: -21.8, y: 3.45, printH: 1.58 },
  { work: pickHallWork("orange-ball"), z: -21.8, y: 1.5, printH: 0.9 },
  // Bloco 3 (z = -27.6)
  { work: pickHallWork("aura-quadriptico"), z: -27.6, y: 3.52, printH: 1.76 },
  { work: pickHallWork("entre-ondas"), z: -27.6, y: 1.48, printH: 0.96 },
  // Bloco 4 (z = -33.4)
  { work: pickHallWork("silencio-azul"), z: -33.4, y: 3.45, printH: 1.56 },
  { work: pulsoPanel("pulso-3.png", "Pulso III"), z: -33.4, y: 1.52, printH: 0.92 },
  // Bloco 5 (z = -39.2)
  { work: pickHallWork("verte-pantone"), z: -39.2, y: 3.48, printH: 1.62 },
  { work: pickHallWork("spikes-formas"), z: -39.2, y: 1.5, printH: 0.94 },
  // Bloco 6 (z = -45.0)
  { work: pickHallWork("olhos-1"), z: -45.0, y: 3.45, printH: 1.58 },
  { work: pulsoPanel("pulso-4.png", "Pulso IV"), z: -45.0, y: 1.52, printH: 0.92 },
  // Bloco 7 (z = -50.8)
  { work: pickHallWork("peach-pantone"), z: -50.8, y: 3.48, printH: 1.6 },
  { work: pulsoPanel("pulso-2.png", "Pulso II"), z: -50.8, y: 1.5, printH: 0.94 },
  // Bloco 8 (z = -56.6)
  { work: pickHallWork("aura-quadriptico"), z: -56.6, y: 3.45, printH: 1.64 },
  { work: pickHallWork("silencio-azul"), z: -56.6, y: 1.52, printH: 0.96 },
];

const CORRIDOR_RIGHT_HANGS: SalonHang[] = [
  // Bloco 1 (z = -16.0)
  { work: pickHallWork("olhos-1"), z: -16.0, y: 3.48, printH: 1.62 },
  { work: pulsoPanel("pulso-2.png", "Pulso II"), z: -16.0, y: 1.5, printH: 0.92 },
  // Bloco 2 (z = -21.8)
  { work: pickHallWork("aura-quadriptico"), z: -21.8, y: 3.52, printH: 1.74 },
  { work: pickHallWork("spikes-formas"), z: -21.8, y: 1.48, printH: 0.92 },
  // Bloco 3 (z = -27.6)
  { work: pickHallWork("cubo-blue"), z: -27.6, y: 3.5, printH: 1.72 },
  { work: pickHallWork("entre-ondas"), z: -27.6, y: 1.5, printH: 0.94 },
  // Bloco 4 (z = -33.4)
  { work: pickHallWork("peach-pantone"), z: -33.4, y: 3.45, printH: 1.58 },
  { work: pulsoPanel("pulso-1.png", "Pulso I"), z: -33.4, y: 1.52, printH: 0.9 },
  // Bloco 5 (z = -39.2)
  { work: pickHallWork("silencio-azul"), z: -39.2, y: 3.48, printH: 1.6 },
  { work: pickHallWork("orange-ball"), z: -39.2, y: 1.5, printH: 0.92 },
  // Bloco 6 (z = -45.0)
  { work: pickHallWork("olhos-2"), z: -45.0, y: 3.46, printH: 1.6 },
  { work: pulsoPanel("pulso-3.png", "Pulso III"), z: -45.0, y: 1.52, printH: 0.92 },
  // Bloco 7 (z = -50.8)
  { work: pickHallWork("verte-pantone"), z: -50.8, y: 3.48, printH: 1.62 },
  { work: pulsoPanel("pulso-4.png", "Pulso IV"), z: -50.8, y: 1.5, printH: 0.92 },
  // Bloco 8 (z = -56.6)
  { work: pickHallWork("cubo-blue"), z: -56.6, y: 3.46, printH: 1.64 },
  { work: pickHallWork("peach-pantone"), z: -56.6, y: 1.52, printH: 0.94 },
];

const CORRIDOR_LEFT = CORRIDOR_LEFT_HANGS.map((h) => h.work);
const CORRIDOR_RIGHT = CORRIDOR_RIGHT_HANGS.map((h) => h.work);
const CORRIDOR_HANG_COUNT = CORRIDOR_LEFT_HANGS.length + CORRIDOR_RIGHT_HANGS.length;
const CORRIDOR_SHADER_SLOTS = 40;

// #region timeline
export const chsClamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const chsSpan = (p: number, a: number, b: number) => chsClamp((p - a) / (b - a));
export const chsLerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const chsSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * chsClamp(t));
export const chsSmooth = (a: number, b: number, v: number) => {
  const k = chsSpan(v, a, b);
  return k * k * (3 - 2 * k);
};
export const chsDamp = (dt: number, tau: number) => 1 - Math.exp(-dt / tau);

export const CHS_HALL = {
  halfW: 11,
  roofY: 8.5,
  zFront: 8,
  zBack: -62,
  zDoor: -10,
  doorHW: 2.4,
  doorH: 5.4,
  lantern: 5.5,
  mullStep: 1.4,
  mullW: 0.2,
  purlStep: 3,
  purlW: 0.16,
  portal: 6,
  rafterW: 0.42,
  colW: 0.36,
};

export const CHS_WORKS = {
  printH: 2.2,
  mat: 0.14,
  border: 0.05,
  gap: 2.65,
  y: 2.55,
  srcPx: 695,
};

export const CHS_PORTAL = {
  doorWidth: 2.15,
  doorHeight: 4.22,
  spacing: 3.18,
  hoverAngle: -0.55,
  hoverGlow: 0.82,
  idleGlow: 0.1,
  enterAngle: -1.54,
  enterGlow: 1,
  enterDuration: 1.0,
  approachOffset: 0.34,
  interactFrom: 0.72,
};

export const CHS_ENTRANCE = {
  printH: 1.85,
  mat: 0.1,
  border: 0.035,
  y: 2.85,
};

const GALLERY_WALL_T = 0.4;

export const CHS_PUSH = 0.9;
export const CHS_START = { x: 0.55, y: 1.85, z: 6.5 };
export const CHS_START_MOBILE = { x: 0, y: 2.05, z: 4.0 };

export const CHS_BEATS = {
  drift: [0, 0.18] as const,
  fly: [0.02, 0.9] as const,
  labels: [0.8, 0.94] as const,
  push: [0.9, 1] as const,
};

export const chsVfov = (aspect: number) =>
  aspect >= 1 ? 50 : Math.min(70, 50 + (1 - aspect) * 40);

export function chsFitDistance(
  aspect: number,
  vfovDeg: number,
  hPx: number,
  spanW: number,
  spanH: number,
) {
  const W = CHS_WORKS;
  const vh = Math.max(
    spanH / 0.58,
    spanW / (aspect >= 1 ? 0.78 : 0.9) / aspect,
    (W.printH * hPx) / (W.srcPx - 15),
  );
  return vh / (2 * Math.tan((vfovDeg * Math.PI) / 360));
}

export function chsFlight(p: number) {
  const B = CHS_BEATS;
  const f =
    0.05 * chsSpan(p, B.drift[0], B.drift[1]) +
    0.95 * chsSine(chsSpan(p, B.fly[0], B.fly[1]));
  return { f, push: chsSine(chsSpan(p, B.push[0], B.push[1])) };
}

export function chsCameraAt(
  f: number,
  q: number,
  dEnd: number,
  start: { x: number; y: number; z: number } = CHS_START,
) {
  const H = CHS_HALL;
  const S = start;
  const zArrive = H.zBack + dEnd / CHS_PUSH;
  const u = chsClamp(f);
  const z = chsLerp(S.z, zArrive, u) - q * (dEnd / CHS_PUSH - dEnd);
  const x = S.x * Math.sin(Math.PI * (u * 1.5 + 0.5)) * (1 - u);
  const y = S.y + (2.3 - S.y) * chsSmooth(0.25, 1, u);
  return { x, y, z, lx: x * 0.2, ly: chsLerp(2.15, 2.3, u), lz: H.zBack };
}

export function chsHash(x: number, y: number) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
// #endregion

/* ------------------------------------------------------------------ shaders */

const ARCH_VERT = [
  "varying vec3 vW;",
  "varying vec3 vN;",
  "varying vec2 vUv;",
  "void main() {",
  "  vec4 lp = vec4(position, 1.0);",
  "  vec3 n = normal;",
  "  #ifdef USE_INSTANCING",
  "  lp = instanceMatrix * lp;",
  "  n = mat3(instanceMatrix) * n;",
  "  #endif",
  "  vec4 wp = modelMatrix * lp;",
  "  vW = wp.xyz;",
  "  vN = normalize(mat3(modelMatrix) * n);",
  "  vUv = uv;",
  "  gl_Position = projectionMatrix * viewMatrix * wp;",
  "}",
].join("\n");

const ARCH_FRAG = [
  "uniform vec3 uSun;",
  "uniform int uMode;",
  "uniform vec3 uColor;",
  "uniform sampler2D uMap;",
  "uniform float uTexScale;",
  "uniform float uSheen;",
  "uniform float uAlpha;",
  "uniform vec3 uWorks[3];",
  "uniform vec2 uFrame;",
  "uniform vec3 uCorridor[40];",
  "uniform vec2 uCorFrames[40];",
  "uniform vec4 uSignage;",
  "uniform float uExposure;",
  "varying vec3 vW;",
  "varying vec3 vN;",
  "varying vec2 vUv;",
  "",
  "float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }",
  "",
  "float rectSd(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }",
  "",
  "float softPillarShadow(vec3 P, vec3 N, vec3 L) {",
  "  return 1.0;",
  "}",
  "",
  "void main() {",
  "  vec3 P = vW;",
  "  vec3 N = normalize(vN);",
  "  vec3 V = cameraPosition - P;",
  "  float dist = length(V);",
  "  V /= max(dist, 1e-4);",
  "  vec3 albedo = uColor;",
  "  if (uMode == 0) {",
  "    vec3 an = abs(N);",
  "    vec2 uv = an.y > 0.5 ? P.xz : (an.x > 0.5 ? vec2(P.z, P.y) : P.xy);",
  "    albedo *= texture2D(uMap, uv / uTexScale).rgb;",
  "  } else if (uMode == 1) {",
  "    albedo = texture2D(uMap, vUv).rgb;",
  "  }",
  "",
  "  float ao = 1.0;",
  "  if (N.y < 0.5) ao *= mix(0.84, 1.0, smoothstep(0.0, 2.2, P.y));",
  "  if (N.y > -0.5) ao *= mix(0.88, 1.0, smoothstep(0.0, 0.75, ROOF_Y - P.y));",
  "  if (abs(N.x) < 0.5) ao *= mix(0.82, 1.0, smoothstep(0.0, 1.45, HALF_W - abs(P.x)));",
  "  if (abs(N.x) < 0.5) {",
  "    float hallSpan = step(Z_BACK - 0.35, P.z) * step(P.z, Z_DOOR - 0.02);",
  "    float gWall = 1.0 - smoothstep(0.0, 1.45, abs(abs(P.x) - LANTERN));",
  "    ao *= mix(1.0, 0.82, gWall * hallSpan);",
  "  }",
  "  if (abs(N.z) < 0.5) {",
  "    ao *= mix(0.84, 1.0, smoothstep(0.0, 1.35, P.z - Z_BACK));",
  "    if (abs(P.x) > DOOR_HW || P.y > DOOR_H) ao *= mix(0.8, 1.0, smoothstep(0.0, 0.85, abs(P.z - Z_DOOR)));",
  "  }",
  "",
  "  if (abs(N.y) < 0.45) {",
  "    float rodape = smoothstep(0.22, 0.0, P.y);",
  "    ao *= mix(1.0, 0.72, rodape);",
  "  }",
  "  if (N.y > 0.5) {",
  "    float doorContact = (1.0 - smoothstep(DOOR_HW, DOOR_HW + 1.1, abs(P.x))) *",
  "      (1.0 - smoothstep(0.0, 1.0, abs(P.z - Z_DOOR)));",
  "    ao *= mix(1.0, 0.84, doorContact * 0.55);",
  "  }",
  "",
  "  float ny = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);",
  "  float ndl = clamp(dot(N, uSun), 0.0, 1.0);",
  "  // Warm architectural museum lighting (golden 2800K-3000K feel)",
  "  vec3 hemi = mix(vec3(0.58, 0.50, 0.41), vec3(0.86, 0.78, 0.68), ny);",
  "  vec3 amb = vec3(0.05, 0.042, 0.032);",
  "  float keyW = mix(0.36, 0.14, abs(N.y));",
  "  vec3 key = vec3(1.0, 0.87, 0.70) * ndl * keyW;",
  "  float pillarSh = softPillarShadow(P, N, uSun);",
  "  float doorSh = 1.0;",
  "  if (P.z < Z_DOOR + 0.15 && P.z > Z_DOOR - 1.4) {",
  "    float inOpen = (1.0 - smoothstep(DOOR_HW - 0.05, DOOR_HW + 0.35, abs(P.x))) *",
  "      (1.0 - smoothstep(DOOR_H - 0.05, DOOR_H + 0.4, P.y));",
  "    float depth = smoothstep(Z_DOOR + 0.1, Z_DOOR - 1.1, P.z);",
  "    doorSh = mix(1.0, 0.76, inOpen * depth * (0.55 + 0.45 * (1.0 - ndl)));",
  "  }",
  "  vec3 light = (hemi + amb + key) * clamp(0.76 + 0.24 * ao, 0.0, 1.0) * pillarSh * doorSh;",
  "",
  "  float edge = clamp(fwidth(N.x) + fwidth(N.y) + fwidth(N.z), 0.0, 0.2);",
  "  light *= 1.0 - edge * 0.85;",
  "",
  "  // Warm LED cove glow along top & base of the entrance facade wall",
  "  vec3 warmLed = vec3(1.0, 0.76, 0.44);",
  "  if (abs(P.z - (Z_DOOR + 0.2)) < 0.85 && N.z > 0.45) {",
  "    float topCove = exp(-max(ROOF_Y - P.y, 0.0) * 1.45);",
  "    float botCove = exp(-max(P.y, 0.0) * 2.1);",
  "    light += warmLed * (topCove * 0.46 + botCove * 0.24);",
  "  }",
  "  // Warm LED cove glow along top & base of the inner corridor walls",
  "  if (P.z < Z_DOOR && P.z > Z_BACK && abs(abs(P.x) - LANTERN) < 0.85 && abs(N.x) > 0.45) {",
  "    light *= 0.82;",
  "    float topCove = exp(-max(ROOF_Y - P.y, 0.0) * 1.15);",
  "    float botCove = exp(-max(P.y, 0.0) * 1.65);",
  "    light += warmLed * (topCove * 0.72 + botCove * 0.42);",
  "  }",
  "  // Warm ceiling halos around the two rows of recessed corridor downlights",
  "  if (N.y < -0.5 && P.z < Z_DOOR && P.z > Z_BACK && abs(P.x) < LANTERN) {",
  "    float cellZ = fract(((Z_DOOR - 4.0) - P.z) / 6.5 + 0.5) - 0.5;",
  "    float dz = cellZ * 6.5;",
  "    float dx = abs(P.x) - 2.1;",
  "    float zMask = smoothstep(Z_DOOR, Z_DOOR - 2.0, P.z) * smoothstep(Z_BACK, Z_BACK + 2.0, P.z);",
  "    float halo = exp(-(dx * dx + dz * dz) * 0.85) * zMask;",
  "    light += warmLed * 0.45 * halo;",
  "  }",
  "  // Warm floor bounce along the entrance wall and down the corridor",
  "  if (N.y > 0.5) {",
  "    float facadeBounce = exp(-abs(P.z - (Z_DOOR + 0.35)) * 0.55) * 0.22;",
  "    float inCorridor = smoothstep(Z_DOOR + 4.0, Z_DOOR - 4.0, P.z);",
  "    float aisleGlow = exp(-P.x * P.x / 10.0) * inCorridor * 0.38;",
  "    float wallBounce = exp(-abs(abs(P.x) - LANTERN) * 0.95) * smoothstep(Z_DOOR + 0.5, Z_DOOR - 1.5, P.z) * step(Z_BACK - 0.5, P.z) * 0.26;",
  "    light += warmLed * (facadeBounce + aisleGlow + wallBounce);",
  "  }",
  "",
  "  float spot = 0.0;",
  "  float shade = 1.0;",
  "  if (P.z < Z_BACK + 0.85) {",
  "    light *= mix(1.0, 0.84, step(0.5, N.z));",
  "    float doorSpot = 0.0;",
  "    for (int i = 0; i < 3; i++) {",
  "      vec2 d = (P.xy - uWorks[i].xy - vec2(0.0, 0.22)) / vec2(2.05, 2.45);",
  "      spot += exp(-dot(d, d) * 1.05);",
  "      vec2 dArch = (P.xy - uWorks[i].xy - vec2(0.0, 0.45)) / vec2(1.65, 2.35);",
  "      float tx = (P.x - uWorks[i].x) / 1.15;",
  "      float ty = (P.y - 4.55) / 1.25;",
  "      float topArch = exp(-tx * tx * 1.4 - ty * ty * 1.6);",
  "      doorSpot += exp(-dot(dArch, dArch) * 1.15) * 0.72 + topArch * 0.85;",
  "      if (N.z > 0.5 && P.z < Z_BACK + 0.02) {",
  "        float sd = rectSd(P.xy - uWorks[i].xy - vec2(0.055, -0.07), uFrame * 0.5);",
  "        shade *= 1.0 - 0.34 * (1.0 - smoothstep(0.0, 0.32, sd));",
  "      }",
  "    }",
  "    light += vec3(0.42, 0.30, 0.16) * doorSpot;",
  "  }",
  "  // Track spotlight cones on the entrance facade (mural left, signage center, sculptures right)",
  "  if (abs(P.z - Z_DOOR) < 1.65) {",
  "    float wallFace = smoothstep(0.15, 0.75, N.z) + 0.2 * (1.0 - abs(N.y));",
  "    // Escurece levemente a parede frontal fora dos fachos para criar contraste arquitetônico real",
  "    light *= mix(1.0, 0.78, wallFace);",
  "",
  "    vec2 dSign = (P.xy - uSignage.xy - vec2(0.0, 0.15)) / max(uSignage.zw, vec2(0.4));",
  "    spot += 0.42 * exp(-dot(dSign, dSign) * 0.85) * wallFace;",
  "",
  "    // 3 cones bem definidos no mural + 3 nas esculturas/planta",
  "    float spotXs[6];",
  "    spotXs[0] = -8.6; spotXs[1] = -6.2; spotXs[2] = -3.8;",
  "    spotXs[3] =  4.25; spotXs[4] = 6.35; spotXs[5] = 8.45;",
  "    float wallSpot = 0.0;",
  "    for (int i = 0; i < 6; i++) {",
  "      float fromTop = clamp((ROOF_Y - P.y) / ROOF_Y, 0.0, 1.0);",
  "      // Cone estreito em cima abrindo suavemente para baixo (efeito scallop de galeria)",
  "      float coneW = mix(0.28, 1.55, pow(fromTop, 0.75));",
  "      float dx = (P.x - spotXs[i]) / coneW;",
  "      float core = exp(-dx * dx * 2.1);",
  "      float vert = smoothstep(0.0, 0.14, fromTop) * exp(-pow(max(fromTop - 0.16, 0.0) * 1.45, 2.0));",
  "      wallSpot += core * vert;",
  "    }",
  "    light += vec3(0.44, 0.34, 0.20) * wallSpot * wallFace;",
  "  }",
  "  // Overhead wall-washers on the inner gallery walls",
  "  if (abs(abs(P.x) - LANTERN) < 2.4 && P.z < Z_DOOR - 0.05 && P.z > Z_BACK) {",
  "    float leftBand = 1.0 - step(1.65, abs(P.x - (-LANTERN + WALL_HALF)));",
  "    float rightBand = 1.0 - step(1.65, abs(P.x - (LANTERN - WALL_HALF)));",
  "    float leftFace = leftBand * (smoothstep(0.15, 0.75, N.x) + 0.2 * (1.0 - abs(N.y)));",
  "    float rightFace = rightBand * (smoothstep(0.15, 0.75, -N.x) + 0.2 * (1.0 - abs(N.y)));",
  "    for (int i = 0; i < 40; i++) {",
  "      vec3 c = uCorridor[i];",
  "      float face = c.x < 0.0 ? leftFace : rightFace;",
  "      vec2 d = (vec2(P.z, P.y) - c.zy - vec2(0.0, 0.22)) / vec2(1.7, 2.25);",
  "      spot += 0.65 * exp(-dot(d, d) * 0.88) * face;",
  "      float onWall = c.x < 0.0",
  "        ? leftBand * step(0.45, N.x) * (1.0 - step(0.35, abs(P.x - (-LANTERN + WALL_HALF))))",
  "        : rightBand * step(0.45, -N.x) * (1.0 - step(0.35, abs(P.x - (LANTERN - WALL_HALF))));",
  "      float sd = rectSd(vec2(P.z, P.y) - c.zy - vec2(0.045, -0.06), uCorFrames[i] * 0.5);",
  "      shade *= 1.0 - 0.36 * onWall * (1.0 - smoothstep(0.0, 0.28, sd));",
  "    }",
  "  }",
  "  light += vec3(0.24, 0.17, 0.095) * spot;",
  "  light *= mix(1.0, shade, 0.9);",
  "",
  "  if (uMode == 1) light = mix(vec3(0.98, 0.95, 0.90), light, 0.26);",
  "",
  "  vec3 col = albedo * light * uExposure;",
  "  if (uSheen > 0.0) col += uSheen * pow(1.0 - max(V.y, 0.0), 4.0) * vec3(1.0, 0.88, 0.72) * ao;",
  "  float fogAmt = 1.0 - exp(-dist * 0.008);",
  "  if (uMode == 1) fogAmt *= 0.16;",
  "  col = mix(col, vec3(0.76, 0.68, 0.58), fogAmt);",
  "  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));",
  "  col += (ign(gl_FragCoord.xy + 17.0) - 0.5) / 255.0;",
  "  gl_FragColor = vec4(col, uAlpha);",
  "}",
].join("\n");

/* --------------------------------------------------------- canvas textures */

function noiseLayer(size: number, cells: number, seed: number) {
  const src = document.createElement("canvas");
  src.width = src.height = cells + 2;
  const g = src.getContext("2d");
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const out = c.getContext("2d");
  if (!g || !out) return c;
  const img = g.createImageData(cells + 2, cells + 2);
  for (let y = 0; y < cells + 2; y++) {
    for (let x = 0; x < cells + 2; x++) {
      const v = Math.floor(
        255 *
          chsHash(
            ((x - 1 + cells) % cells) + seed * 131,
            ((y - 1 + cells) % cells) + seed * 71,
          ),
      );
      const i = (y * (cells + 2) + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const k = size / cells;
  out.imageSmoothingEnabled = true;
  out.imageSmoothingQuality = "high";
  out.drawImage(src, -k, -k, (cells + 2) * k, (cells + 2) * k);
  return c;
}

function galleryFloorCanvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  // Warm polished concrete base
  g.fillStyle = "#BFB4A5";
  g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = "overlay";
  g.globalAlpha = 0.08;
  g.drawImage(noiseLayer(size, 22, 6), 0, 0);
  g.globalAlpha = 0.06;
  g.drawImage(noiseLayer(size, 76, 13), 0, 0);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  const im = g.getImageData(0, 0, size, size);
  for (let i = 0; i < im.data.length; i += 4) {
    const s = (chsHash(i >> 2, 977) - 0.5) * 6;
    im.data[i] = Math.max(0, Math.min(255, im.data[i] + s + 2));
    im.data[i + 1] = Math.max(0, Math.min(255, im.data[i + 1] + s));
    im.data[i + 2] = Math.max(0, Math.min(255, im.data[i + 2] + s - 3));
  }
  g.putImageData(im, 0, 0);
  return c;
}

function trackedTextWidth(
  g: CanvasRenderingContext2D,
  text: string,
  tracking: number,
) {
  const widths = Array.from(text).map((ch) => g.measureText(ch).width);
  const total =
    widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, text.length - 1);
  return { widths, total };
}

function fillTrackedText(
  g: CanvasRenderingContext2D,
  text: string,
  x0: number,
  y: number,
  widths: number[],
  tracking: number,
) {
  let x = x0;
  for (let i = 0; i < text.length; i++) {
    g.fillText(text[i], Math.round(x), Math.round(y));
    x += widths[i] + tracking;
  }
}

function galleryWallLetteringCanvas() {
  const W = WALL_LETTER_TEX.w;
  const H = WALL_LETTER_TEX.h;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { alpha: true });
  if (!g) return c;
  g.clearRect(0, 0, W, H);

  const eyebrow = "BEM-VINDO À";
  const title = "RAW GALERIA DE ARTE";
  const padX = Math.round(W * 0.04);
  const maxTextW = W - padX * 2;
  const sans = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const serif = 'Newsreader, Georgia, "Times New Roman", serif';

  const fitLine = (
    text: string,
    weight: number,
    family: string,
    trackRatio: number,
    maxSize: number,
    maxHFrac: number,
  ) => {
    const fontOf = (s: number) => `${weight} ${s}px ${family}`;
    let size = Math.round(maxSize * 0.5);
    let tracking = size * trackRatio;
    let widths = Array.from(text).map(() => 0);
    let lo = 18;
    let hi = maxSize;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      g.font = fontOf(mid);
      const tr = mid * trackRatio;
      const { widths: ws, total } = trackedTextWidth(g, text, tr);
      if (total <= maxTextW && mid < H * maxHFrac) {
        size = mid;
        tracking = tr;
        widths = ws;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return { size, tracking, widths, font: fontOf(size) };
  };

  const eye = fitLine(eyebrow, 400, sans, 0.28, 200, 0.2);
  const tit = fitLine(title, 500, serif, 0.06, 380, 0.48);
  g.font = eye.font;
  const eyeLayout = trackedTextWidth(g, eyebrow, eye.tracking);
  g.font = tit.font;
  const titLayout = trackedTextWidth(g, title, tit.tracking);

  const stackGap = Math.round(tit.size * 0.28);
  const stackH = eye.size + stackGap + tit.size;
  const bottomPad = Math.round(H * 0.07);
  const stackTop = H - bottomPad - stackH;
  const eyeY = stackTop + eye.size * 0.55;
  const titY = stackTop + eye.size + stackGap + tit.size * 0.52;

  g.textAlign = "left";
  g.textBaseline = "middle";

  const drawPass = (withShadow: boolean) => {
    if (withShadow) {
      g.shadowColor = "rgba(26, 20, 14, 0.32)";
      g.shadowBlur = Math.max(14, Math.round(tit.size * 0.12));
      g.shadowOffsetX = Math.max(3, Math.round(tit.size * 0.028));
      g.shadowOffsetY = Math.max(5, Math.round(tit.size * 0.045));
    } else {
      g.shadowColor = "transparent";
      g.shadowBlur = 0;
      g.shadowOffsetX = 0;
      g.shadowOffsetY = 0;
    }
    g.font = eye.font;
    g.fillStyle = WALL_LETTER_EYEBROW;
    fillTrackedText(
      g,
      eyebrow,
      (W - eyeLayout.total) / 2,
      eyeY,
      eyeLayout.widths,
      eye.tracking,
    );
    g.font = tit.font;
    g.fillStyle = WALL_LETTER;
    fillTrackedText(
      g,
      title,
      (W - titLayout.total) / 2,
      titY,
      titLayout.widths,
      tit.tracking,
    );
  };

  drawPass(true);
  drawPass(false);
  return c;
}

function frameForSalon(aspect: number, printH: number) {
  const E = CHS_ENTRANCE;
  const printW = printH * aspect;
  return {
    printW,
    printH,
    w: printW + 2 * (E.mat + E.border),
    h: printH + 2 * (E.mat + E.border),
  };
}

function createContactShadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, "rgba(22, 16, 10, 0.62)");
  grad.addColorStop(0.55, "rgba(22, 16, 10, 0.22)");
  grad.addColorStop(1, "rgba(22, 16, 10, 0.0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function trimTransparentImage(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const ctx = src.getContext("2d", { willReadFrequently: true });
  if (!ctx || w === 0 || h === 0) return src;
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, w, h);

  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return src;

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = document.createElement("canvas");
  out.width = cw;
  out.height = ch;
  const outCtx = out.getContext("2d");
  outCtx?.drawImage(src, minX, minY, cw, ch, 0, 0, cw, ch);
  return out;
}

/** Builds the entrance exhibition props as transparent image planes seated on the floor. */
function createEntranceProps(
  zWallFront: number,
  loader: THREE.TextureLoader,
  plane: THREE.PlaneGeometry,
  aniso: number,
  keep: <T extends { dispose: () => void }>(x: T) => T,
  onTextureLoaded: () => void,
) {
  const group = new THREE.Group();
  const desktopOnlyGroup = new THREE.Group();
  const mobileOnlyGroup = new THREE.Group();

  const shadowTex = keep(createContactShadowTexture());
  const shadowMat = keep(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    }),
  );

  const mobilePedestalX = 3.25;
  const mobilePedestalScale = 0.78;
  const mobilePedestalH = 4.6 * mobilePedestalScale;
  const mobileShadowW = 1.25 * mobilePedestalScale;
  const mobileShadowD = 0.75 * mobilePedestalScale;
  const items = [
    { src: "/escultura-esquerda.png", x: 4.25, h: 4.6, z: zWallFront + 0.65, shW: 1.25, shD: 0.75, parent: desktopOnlyGroup },
    { src: "/planta-entrada.png", x: 6.35, h: 3.1, z: zWallFront + 0.95, shW: 1.15, shD: 0.75, parent: desktopOnlyGroup },
    { src: "/escultura-direita.png", x: 8.45, h: 4.6, z: zWallFront + 0.65, shW: 1.25, shD: 0.75, parent: desktopOnlyGroup },
    { src: "/escultura-esquerda.png", x: -mobilePedestalX, h: mobilePedestalH, z: zWallFront + 0.65, shW: mobileShadowW, shD: mobileShadowD, parent: mobileOnlyGroup },
    { src: "/escultura-esquerda.png", x: mobilePedestalX, h: mobilePedestalH, z: zWallFront + 0.65, shW: mobileShadowW, shD: mobileShadowD, parent: mobileOnlyGroup },
  ] as const;

  for (const item of items) {
    // Sombra de contato no chão para assentar o objeto no piso
    const shadow = new THREE.Mesh(plane, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(item.shW, item.shD, 1);
    shadow.position.set(item.x, 0.008, item.z);
    shadow.renderOrder = 1;
    item.parent.add(shadow);

    const tex: THREE.Texture = keep(
      loader.load(item.src, (loadedTex) => {
        const img = loadedTex.image as HTMLImageElement | undefined;
        if (img) {
          const trimmed = trimTransparentImage(img);
          if (trimmed.width > 0 && trimmed.height > 0) {
            const trimmedTex = keep(new THREE.CanvasTexture(trimmed));
            trimmedTex.colorSpace = THREE.SRGBColorSpace;
            trimmedTex.anisotropy = aniso;
            trimmedTex.needsUpdate = true;
            mat.map = trimmedTex;
            mat.needsUpdate = true;
            mesh.scale.set(item.h * (trimmed.width / trimmed.height), item.h, 1);
          }
        }
        onTextureLoaded();
      }),
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;

    const mat = keep(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.05,
        depthWrite: true,
        side: THREE.FrontSide,
      }),
    );

    const mesh = new THREE.Mesh(plane, mat);
    mesh.scale.set(item.h * 0.6, item.h, 1);
    mesh.position.set(item.x, item.h / 2 - 0.01, item.z);
    mesh.renderOrder = 2;
    item.parent.add(mesh);
  }

  mobileOnlyGroup.visible = false;
  group.add(desktopOnlyGroup, mobileOnlyGroup);

  return { group, desktopOnlyGroup, mobileOnlyGroup };
}

function createWarmHaloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(255, 240, 200, 0.95)");
  grad.addColorStop(0.28, "rgba(255, 214, 145, 0.52)");
  grad.addColorStop(0.62, "rgba(255, 190, 110, 0.16)");
  grad.addColorStop(1, "rgba(255, 180, 95, 0.0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Builds warm LED cove strips along the entrance facade, inner corridor coves, downlights with halos & door sconces. */
function createCeilingLights(
  roofY: number,
  zDoor: number,
  zBack: number,
  keep: <T extends { dispose: () => void }>(x: T) => T,
) {
  const group = new THREE.Group();
  const bulbMat = keep(new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
  const ledStripMat = keep(new THREE.MeshBasicMaterial({ color: 0xffe0a3 }));
  const corridorLedMat = keep(new THREE.MeshBasicMaterial({ color: 0xffe4ad }));

  // Sanca LED quente no topo da parede frontal
  const facadeLedTop = new THREE.Mesh(keep(new THREE.BoxGeometry(21.6, 0.06, 0.06)), ledStripMat);
  facadeLedTop.position.set(0, roofY - 0.04, zDoor + 0.24);
  group.add(facadeLedTop);

  // 4 fitas físicas de LED quente nas paredes internas do corredor (topo e rodapé)
  const corridorZStart = zDoor - 0.2;
  const corridorZEnd = zBack + 0.1;
  const corridorLen = corridorZStart - corridorZEnd;
  const corridorZMid = (corridorZStart + corridorZEnd) / 2;
  const corridorLedGeo = keep(new THREE.BoxGeometry(0.05, 0.05, corridorLen));
  const corridorLedX = CHS_HALL.lantern - 0.22;
  for (const side of [-1, 1] as const) {
    for (const y of [roofY - 0.05, 0.05]) {
      const strip = new THREE.Mesh(corridorLedGeo, corridorLedMat);
      strip.position.set(side * corridorLedX, y, corridorZMid);
      group.add(strip);
    }
  }

  // Halo radial dourado compartilhado para spots do teto e arandelas
  const haloTex = keep(createWarmHaloTexture());
  const haloGeo = keep(new THREE.PlaneGeometry(1, 1));
  const spotHaloMat = keep(
    new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.72,
    }),
  );

  // Spots embutidos no teto do corredor com miolo claro + halo radial suave
  const downlightGeo = keep(new THREE.CircleGeometry(0.11, 16));
  for (let z = zDoor - 4; z > zBack + 3; z -= 6.5) {
    for (const x of [-2.1, 2.1]) {
      const dl = new THREE.Mesh(downlightGeo, bulbMat);
      dl.rotation.x = Math.PI / 2;
      dl.position.set(x, roofY - 0.02, z);
      group.add(dl);

      const halo = new THREE.Mesh(haloGeo, spotHaloMat);
      halo.rotation.x = Math.PI / 2;
      halo.scale.set(1.1, 1.1, 1);
      halo.position.set(x, roofY - 0.025, z);
      group.add(halo);
    }
  }

  return group;
}

const CHT_CSS = `
.cht-root { position: relative; width: 100%; }
.cht-root *, .cht-root *::before, .cht-root *::after { box-sizing: border-box; }
.cht-track { position: relative; width: 100%; }
.cht-stage {
  position: sticky; top: 0; width: 100%; height: 100svh; overflow: hidden;
  background: #EDE5DA;
}
.cht-canvas { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; max-width: none; display: block; pointer-events: auto; cursor: default; }
.cht-canvas.is-door-hover { cursor: pointer; }
.cht-sr {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0;
}
`;

function refreshScrollTriggers() {
  void import("gsap/ScrollTrigger")
    .then(({ ScrollTrigger }) => {
      ScrollTrigger.refresh();
    })
    .catch(() => {});
}

export default function ConcreteHallTransition({
  children,
  scrollLength = 5.5,
  className,
}: ConcreteHallTransitionProps) {
  const router = useRouter();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const walkthroughRef = React.useRef<DoorWalkthroughController | null>(null);
  const walkthroughOverlayRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const walkthroughOverlay = walkthroughOverlayRef.current;
    if (!root || !track || !stage || !canvas || !walkthroughOverlay) return;

    const probe = document.createElement("canvas");
    const probeGl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!probeGl) return;
    probeGl.getExtension("WEBGL_lose_context")?.loseContext();

    if (!walkthroughRef.current) {
      walkthroughRef.current = new DoorWalkthroughController();
    }
    const walkthrough = walkthroughRef.current;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const HALL = CHS_HALL;
    const PORTAL = CHS_PORTAL;
    const spanW = 2 * PORTAL.spacing + PORTAL.doorWidth;
    const spanH = PORTAL.doorHeight + 0.55;
    const workPos = [-PORTAL.spacing, 0, PORTAL.spacing].map(
      (x) =>
        new THREE.Vector3(x, PORTAL.doorHeight * 0.52, HALL.zBack + 0.07),
    );
    const maxFrame = {
      w: PORTAL.doorWidth + 0.28,
      h: PORTAL.doorHeight + 0.2,
    };
    const sideW = HALL.halfW - HALL.doorHW;

    const sideFrameDepth = 0.064;
    const sideFrameGap = 0.02;
    const corridorLayout: {
      work: HallWork;
      frame: ReturnType<typeof frameForSalon>;
      facing: 1 | -1;
      x: number;
      y: number;
      z: number;
    }[] = [];
    const pushCorridorSide = (hangs: readonly SalonHang[], facing: 1 | -1) => {
      const faceX = -facing * (HALL.lantern - GALLERY_WALL_T / 2);
      hangs.forEach((hang) => {
        corridorLayout.push({
          work: hang.work,
          frame: frameForSalon(hang.work.aspectRatio, hang.printH),
          facing,
          x: faceX + facing * (sideFrameGap + sideFrameDepth / 2),
          y: hang.y,
          z: hang.z,
        });
      });
    };
    pushCorridorSide(CORRIDOR_LEFT_HANGS, 1);
    pushCorridorSide(CORRIDOR_RIGHT_HANGS, -1);

    const corridorUniformSlots = Math.max(CORRIDOR_HANG_COUNT, CORRIDOR_SHADER_SLOTS);
    const corridorPos = Array.from({ length: corridorUniformSlots }, (_, i) => {
      const p = corridorLayout[i];
      return p ? new THREE.Vector3(p.x, p.y, p.z) : new THREE.Vector3(0, -40, 0);
    });
    const corridorFrames = Array.from({ length: corridorUniformSlots }, (_, i) => {
      const p = corridorLayout[i];
      return p ? new THREE.Vector2(p.frame.w, p.frame.h) : new THREE.Vector2(0.01, 0.01);
    });

    let dirty = true;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
    const scene = new THREE.Scene();
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T): T => {
      disposables.push(x);
      return x;
    };

    const sun = new THREE.Vector3(0.45, 0.82, 0.35).normalize();
    let portals: ReturnType<typeof createGalleryPortalDoors> | null = null;
    let hoveredDoor: PortalDoorInstance | null = null;
    let muralMesh: THREE.Mesh | null = null;
    let entranceProps: ReturnType<typeof createEntranceProps> | null = null;
    let updateSignageLayout: ((mobile: boolean) => void) | null = null;

    const shared = {
      uSun: { value: sun },
      uWorks: { value: workPos },
      uFrame: { value: new THREE.Vector2(maxFrame.w, maxFrame.h) },
      uCorridor: { value: corridorPos },
      uCorFrames: { value: corridorFrames },
      uSignage: { value: new THREE.Vector4(0, 6.2, 4.5, 1.1) },
      uExposure: { value: 0.94 },
    };

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const defines = {
      HALF_W: HALL.halfW.toFixed(3),
      ROOF_Y: HALL.roofY.toFixed(3),
      Z_BACK: HALL.zBack.toFixed(3),
      Z_DOOR: HALL.zDoor.toFixed(3),
      Z_FRONT: HALL.zFront.toFixed(3),
      DOOR_HW: HALL.doorHW.toFixed(3),
      DOOR_H: HALL.doorH.toFixed(3),
      LANTERN: HALL.lantern.toFixed(3),
      PORTAL: HALL.portal.toFixed(3),
      COL_W: HALL.colW.toFixed(3),
      WALL_HALF: (GALLERY_WALL_T / 2).toFixed(3),
    };

    const blank: THREE.DataTexture = keep(
      new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1),
    );
    blank.needsUpdate = true;

    const mat = (
      mode: number,
      color: string,
      map: THREE.Texture | null = null,
      texScale = 4,
      sheen = 0,
      alpha = 1,
    ): THREE.ShaderMaterial =>
      keep(
        new THREE.ShaderMaterial({
          defines,
          uniforms: {
            ...shared,
            uMode: { value: mode },
            uColor: { value: new THREE.Color(color) },
            uMap: { value: map || blank },
            uTexScale: { value: texScale },
            uSheen: { value: sheen },
            uAlpha: { value: alpha },
          },
          vertexShader: ARCH_VERT,
          fragmentShader: ARCH_FRAG,
          transparent: alpha < 1,
        }),
      );

    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
      renderer.setClearColor(new THREE.Color(HALL_BG), 1);
      renderer.autoClear = false;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // Warm gallery lighting rig for 3D props, pedestals, sculptures & doors
      const ambLight = new THREE.AmbientLight(0xffe9cc, 0.42);
      const hemiLight = new THREE.HemisphereLight(0xffe6c2, 0x7a6855, 0.55);
      const keyLight = new THREE.DirectionalLight(0xffddb0, 0.85);
      keyLight.position.set(8.5, 14, 10);
      keyLight.target.position.set(0, 2.2, HALL.zDoor - 4);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 90;
      keyLight.shadow.camera.left = -18;
      keyLight.shadow.camera.right = 18;
      keyLight.shadow.camera.top = 22;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.00025;
      keyLight.shadow.normalBias = 0.035;
      keyLight.shadow.radius = 3.5;
      scene.add(ambLight, hemiLight, keyLight, keyLight.target);

      // Warm accent point lights over the right sculptures/plant
      const rightWarmLight = new THREE.PointLight(0xffd296, 1.4, 16, 1.4);
      rightWarmLight.position.set(6.4, HALL.roofY - 1.2, HALL.zDoor + 2.4);
      scene.add(rightWarmLight);

      const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const canvasTex = (cv: HTMLCanvasElement, repeat = true) => {
        const t: THREE.CanvasTexture = keep(new THREE.CanvasTexture(cv));
        t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = aniso;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        return t;
      };

      const floorTex = canvasTex(galleryFloorCanvas(isMobile ? 512 : 1024));
      const letterTex = canvasTex(galleryWallLetteringCanvas(), false);
      letterTex.premultiplyAlpha = false;
      letterTex.needsUpdate = true;

      const mWall = mat(2, TONE.wall);
      const mJamb = mat(2, TONE.jamb);
      // Semi-transparent polished concrete over the real-time Reflector below
      const mFloor = mat(0, "#E5DBD0", floorTex, 5.5, 0.16, 0.64);
      const mCeil = mat(2, TONE.ceil);
      const mFrame = mat(2, TONE.frame);
      const mMat = mat(2, TONE.mat);

      const unit: THREE.BoxGeometry = keep(new THREE.BoxGeometry(1, 1, 1));
      const plane: THREE.PlaneGeometry = keep(new THREE.PlaneGeometry(1, 1));

      const box = (
        m: THREE.Material,
        cx: number,
        cy: number,
        cz: number,
        sx: number,
        sy: number,
        sz: number,
        shadow: "cast" | "receive" | "both" | "none" = "both",
      ) => {
        const mesh = new THREE.Mesh(unit, m);
        mesh.position.set(cx, cy, cz);
        mesh.scale.set(sx, sy, sz);
        mesh.castShadow = shadow === "cast" || shadow === "both";
        mesh.receiveShadow = shadow === "receive" || shadow === "both";
        scene.add(mesh);
        return mesh;
      };

      const len = HALL.zFront - HALL.zBack;
      const zMid = (HALL.zFront + HALL.zBack) / 2;

      // Real-time planar Reflector underneath the semi-transparent polished concrete floor
      const reflectorGeo = keep(new THREE.PlaneGeometry(HALL.halfW * 2, len));
      const reflector = new Reflector(reflectorGeo, {
        clipBias: 0.003,
        textureWidth: isMobile ? 512 : 1024,
        textureHeight: isMobile ? 512 : 1024,
        color: 0xa69888,
      });
      reflector.rotation.x = -Math.PI / 2;
      reflector.position.set(0, -0.004, zMid);
      scene.add(reflector);
      disposables.push({ dispose: () => reflector.dispose() });

      const floor = new THREE.Mesh(plane, mFloor);
      floor.rotation.x = -Math.PI / 2;
      floor.scale.set(HALL.halfW * 2, len, 1);
      floor.position.set(0, 0, zMid);
      floor.receiveShadow = true;
      floor.castShadow = false;
      scene.add(floor);

      box(mWall, -HALL.halfW - 0.2, HALL.roofY / 2, zMid, 0.4, HALL.roofY, len, "receive");
      box(mWall, HALL.halfW + 0.2, HALL.roofY / 2, zMid, 0.4, HALL.roofY, len, "receive");
      box(mWall, 0, HALL.roofY / 2, HALL.zBack - 0.2, HALL.halfW * 2 + 0.8, HALL.roofY, 0.4, "receive");

      const ceiling = new THREE.Mesh(plane, mCeil);
      ceiling.rotation.x = Math.PI / 2;
      ceiling.scale.set(HALL.halfW * 2 + 0.8, len, 1);
      ceiling.position.set(0, HALL.roofY, zMid);
      ceiling.receiveShadow = true;
      scene.add(ceiling);

      // Entrance facade wall flanking the doorway
      box(
        mWall,
        -(HALL.doorHW + sideW / 2),
        HALL.roofY / 2,
        HALL.zDoor,
        sideW,
        HALL.roofY,
        0.4,
        "both",
      );
      box(
        mWall,
        HALL.doorHW + sideW / 2,
        HALL.roofY / 2,
        HALL.zDoor,
        sideW,
        HALL.roofY,
        0.4,
        "both",
      );
      box(
        mWall,
        0,
        (HALL.doorH + HALL.roofY) / 2,
        HALL.zDoor,
        HALL.doorHW * 2,
        HALL.roofY - HALL.doorH,
        0.4,
        "both",
      );

      // Doorway recess
      const jambD = 0.72;
      const jambT = 0.26;
      box(
        mJamb,
        -(HALL.doorHW + jambT / 2),
        HALL.doorH / 2,
        HALL.zDoor - jambD / 2,
        jambT,
        HALL.doorH,
        jambD,
        "both",
      );
      box(
        mJamb,
        HALL.doorHW + jambT / 2,
        HALL.doorH / 2,
        HALL.zDoor - jambD / 2,
        jambT,
        HALL.doorH,
        jambD,
        "both",
      );
      box(
        mJamb,
        0,
        HALL.doorH + jambT / 2,
        HALL.zDoor - jambD / 2,
        HALL.doorHW * 2 + jambT * 2,
        jambT,
        jambD,
        "both",
      );

      // Inner corridor walls
      const galleryZFront = HALL.zDoor - 0.15;
      const galleryZBack = HALL.zBack - 0.05;
      const galleryLen = galleryZFront - galleryZBack;
      const galleryZMid = (galleryZFront + galleryZBack) / 2;
      box(
        mWall,
        -HALL.lantern,
        HALL.roofY / 2,
        galleryZMid,
        GALLERY_WALL_T,
        HALL.roofY,
        galleryLen,
        "both",
      );
      box(
        mWall,
        HALL.lantern,
        HALL.roofY / 2,
        galleryZMid,
        GALLERY_WALL_T,
        HALL.roofY,
        galleryLen,
        "both",
      );

      // Signage above doorway
      const MOBILE_SIGNAGE_SCALE = 1.18;
      const headerBand = HALL.roofY - HALL.doorH;
      const texAspect = WALL_LETTER_TEX.h / WALL_LETTER_TEX.w;
      const maxLetterH = headerBand * 0.78;
      const baseLetterW = Math.min(HALL.doorHW * 2 * 1.35, maxLetterH / texAspect);
      const baseLetterH = baseLetterW * texAspect;
      const entranceFaceZ = HALL.zDoor + 0.2;

      const letterMat = keep(
        new THREE.MeshBasicMaterial({
          map: letterTex,
          color: 0xffffff,
          transparent: true,
          depthWrite: false,
          alphaTest: 0.01,
          toneMapped: false,
          side: THREE.FrontSide,
        }),
      );
      const letter = new THREE.Mesh(plane, letterMat);
      letter.renderOrder = 2;
      scene.add(letter);

      updateSignageLayout = (mobile: boolean) => {
        const scale = mobile ? MOBILE_SIGNAGE_SCALE : 1;
        const letterW = baseLetterW * scale;
        const letterH = baseLetterH * scale;
        const centeredGap = headerBand * 0.5 - letterH * 0.5;
        const letterY = HALL.doorH + letterH * 0.5 + centeredGap * 0.125;
        shared.uSignage.value.set(0, letterY, letterW * 0.52, letterH * 0.55);
        letter.scale.set(letterW, letterH, 1);
        letter.position.set(0, letterY, entranceFaceZ + 0.035);
      };
      updateSignageLayout(isMobile);

      const loader = new THREE.TextureLoader();

      // Left entrance wall: Jamile's transparent line-art mural (/mural-jamile.png)
      const muralTex: THREE.Texture = keep(
        loader.load(MURAL_SRC, () => {
          dirty = true;
        }),
      );
      muralTex.colorSpace = THREE.SRGBColorSpace;
      muralTex.anisotropy = aniso;
      const muralMat = keep(
        new THREE.MeshBasicMaterial({
          map: muralTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.92,
          side: THREE.FrontSide,
        }),
      );
      const muralW = sideW * 0.92;
      const muralH = HALL.roofY * 0.9;
      muralMesh = new THREE.Mesh(plane, muralMat);
      muralMesh.scale.set(muralW, muralH, 1);
      muralMesh.position.set(-(HALL.doorHW + sideW / 2) - 0.15, HALL.roofY * 0.49, entranceFaceZ + 0.025);
      muralMesh.renderOrder = 1;
      scene.add(muralMesh);

      // RoomEnvironment PMREM for portal doors & bronze/iron props
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      const doorEnvMap = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();
      disposables.push({
        dispose: () => {
          envRT.dispose();
        },
      });

      // Entrance wall props (right side on desktop; symmetrical pair flanking doorway on mobile)
      entranceProps = createEntranceProps(
        entranceFaceZ,
        loader,
        plane,
        aniso,
        keep,
        () => {
          dirty = true;
        },
      );
      scene.add(entranceProps.group);

      // Ceiling black track lights + warm LED cove strips + corridor recessed downlights
      const ceilingLights = createCeilingLights(HALL.roofY, HALL.zDoor, HALL.zBack, keep);
      scene.add(ceilingLights);

      // Three architectural portal doors on the far back wall
      portals = createGalleryPortalDoors({
        backWallZ: HALL.zBack,
        floorY: 0,
        doorWidth: PORTAL.doorWidth,
        doorHeight: PORTAL.doorHeight,
        spacing: PORTAL.spacing,
        envMap: doorEnvMap,
        hallHalfW: HALL.halfW,
      });
      scene.add(portals.container);
      disposables.push({ dispose: portals.dispose });

      const portalDownlightXs = [-PORTAL.spacing, 0, PORTAL.spacing];
      portalDownlightXs.forEach((x) => {
        const down = new THREE.PointLight(0xffdca3, 1.1, 14, 1.45);
        down.position.set(x, HALL.roofY - 0.55, HALL.zBack + 0.9);
        scene.add(down);
      });

      // Side-wall salon hangs
      const E = CHS_ENTRANCE;
      const corridorTexCache = new Map<string, THREE.Texture>();
      const corridorPrintMatCache = new Map<string, THREE.ShaderMaterial>();
      const loadCorridorTex = (src: string) => {
        const hit = corridorTexCache.get(src);
        if (hit) return hit;
        const tex: THREE.Texture = keep(
          loader.load(src, () => {
            dirty = true;
          }),
        );
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = aniso;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.flipY = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        corridorTexCache.set(src, tex);
        return tex;
      };
      corridorLayout.forEach((p) => {
        const tex = loadCorridorTex(p.work.src);
        let printMat = corridorPrintMatCache.get(p.work.src);
        if (!printMat) {
          printMat = mat(1, "#ffffff", tex);
          printMat.side = THREE.FrontSide;
          corridorPrintMatCache.set(p.work.src, printMat);
        }
        const fr = p.frame;
        const frameFrontX = p.x + p.facing * (sideFrameDepth / 2);
        box(mFrame, p.x, p.y, p.z, sideFrameDepth, fr.h, fr.w, "cast");
        const yaw = p.facing > 0 ? Math.PI / 2 : -Math.PI / 2;
        const mt = new THREE.Mesh(plane, mMat);
        mt.rotation.y = yaw;
        mt.scale.set(fr.w - 2 * E.border, fr.h - 2 * E.border, 1);
        mt.position.set(frameFrontX + p.facing * 0.012, p.y, p.z);
        scene.add(mt);
        const pr = new THREE.Mesh(plane, printMat);
        pr.rotation.y = yaw;
        pr.scale.set(fr.printW, fr.printH, 1);
        pr.position.set(frameFrontX + p.facing * 0.026, p.y, p.z);
        scene.add(pr);
      });

      root.setAttribute("data-cht-gl", "");
    }

    let W = 1;
    let H = 1;
    let dEnd = 6;
    let vfov = 50;
    let target = 0;
    let p = 0;
    let mobileViewport = isMobile;

    const initialStart = mobileViewport ? CHS_START_MOBILE : CHS_START;
    const cam = {
      x: initialStart.x,
      y: initialStart.y,
      z: initialStart.z,
      lx: 0,
      ly: 2.2,
      lz: HALL.zBack,
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const HOVER_OPEN_SIGN = Math.sign(PORTAL.hoverAngle) || -1;

    const resetDoorPoses = () => {
      if (!portals) return;
      for (const d of portals.doors) {
        d.targetAngle = 0;
        d.currentAngle = 0;
        d.targetGlow = PORTAL.idleGlow;
        d.currentGlow = PORTAL.idleGlow;
        d.pivot.rotation.y = 0;
        d.glowMat.opacity = PORTAL.idleGlow;
      }
    };

    const resetWalkthroughVisuals = () => {
      walkthrough.reset(camera);
      camera.fov = vfov;
      camera.updateProjectionMatrix();
      canvas.classList.remove("is-door-hover");
      hoveredDoor = null;
    };

    const setDoorTargets = (door: PortalDoorInstance | null) => {
      if (!portals || walkthrough.isActive()) return;
      for (const d of portals.doors) {
        const on = d === door;
        d.targetAngle = on ? PORTAL.hoverAngle : 0;
        d.targetGlow = on ? PORTAL.hoverGlow : PORTAL.idleGlow;
      }
      hoveredDoor = door;
      canvas.classList.toggle("is-door-hover", !!door);
      if (door?.config.route) router.prefetch(door.config.route);
      dirty = true;
    };
    const pickDoor = (clientX: number, clientY: number) => {
      if (!portals || !renderer || walkthrough.isActive()) return null;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(
        portals.doors.map((d) => d.hitMesh),
        false,
      );
      if (!hits.length) return null;
      const id = hits[0].object.userData.portalDoorId as string | undefined;
      return portals.doors.find((d) => d.config.id === id) ?? null;
    };
    const canInteract = () => !walkthrough.isActive() && p >= PORTAL.interactFrom;

    const onPointerMove = (e: PointerEvent) => {
      if (!canInteract()) {
        if (hoveredDoor) setDoorTargets(null);
        return;
      }
      const next = pickDoor(e.clientX, e.clientY);
      if (next !== hoveredDoor) setDoorTargets(next);
    };
    const onPointerLeave = () => {
      if (hoveredDoor) setDoorTargets(null);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!canInteract() || e.button !== 0 || !portals) return;
      const door = pickDoor(e.clientX, e.clientY);
      if (!door) return;
      e.preventDefault();
      hoveredDoor = null;
      canvas.classList.remove("is-door-hover");
      router.prefetch(door.config.route);
      walkthrough.start({
        door,
        allDoors: portals.doors,
        camera,
        openDirectionSign: HOVER_OPEN_SIGN,
        durationMs: 1050,
        overlayEl: walkthroughOverlay,
        onComplete: (route) => {
          router.push(route);
        },
      });
      dirty = true;
    };
    const onWheelLock = (e: WheelEvent) => {
      if (walkthrough.isActive()) e.preventDefault();
    };
    const onTouchLock = (e: TouchEvent) => {
      if (walkthrough.isActive()) e.preventDefault();
    };
    const onPageShow = () => {
      resetWalkthroughVisuals();
      resetDoorPoses();
      dirty = true;
      refreshScrollTriggers();
    };

    resetWalkthroughVisuals();
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("wheel", onWheelLock, { passive: false });
    window.addEventListener("touchmove", onTouchLock, { passive: false });
    window.addEventListener("pageshow", onPageShow);

    let camInit = false;

    const layout = () => {
      const r = stage.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      track.style.height = `${H * scrollLength}px`;

      const mobile = W <= 768;
      mobileViewport = mobile;
      if (muralMesh) muralMesh.visible = !mobile;
      if (entranceProps) {
        entranceProps.desktopOnlyGroup.visible = !mobile;
        entranceProps.mobileOnlyGroup.visible = mobile;
      }
      updateSignageLayout?.(mobile);

      const aspect = W / H;
      vfov = chsVfov(aspect);
      if (!walkthrough.isActive()) camera.fov = vfov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      if (renderer) {
        renderer.setSize(W, H, false);
        if (camInit) {
          renderer.setClearColor(
            new THREE.Color(walkthrough.isActive() ? "#F4F3EF" : HALL_BG),
            1,
          );
          renderer.clear();
          renderer.render(scene, camera);
        }
      }
      dEnd = chsFitDistance(aspect, vfov, H, spanW, spanH);
      dirty = true;
      refreshScrollTriggers();
    };

    const ro = new ResizeObserver(layout);
    ro.observe(stage);
    layout();

    let last = performance.now();
    let raf = 0;
    let visible = true;
    let lastP = -1;

    const readProgress = () => {
      if (walkthrough.isActive()) return;
      const range = root.offsetHeight - window.innerHeight;
      if (range <= 0) {
        target = 0;
        return;
      }
      const top = root.getBoundingClientRect().top;
      target = chsClamp(-top / range);
    };

    const onHomeReset = () => {
      resetWalkthroughVisuals();
      resetDoorPoses();
      readProgress();
      dirty = true;
      refreshScrollTriggers();
    };
    window.addEventListener("raw:home-reset", onHomeReset);

    const hallScrollTrigger = ScrollTrigger.create({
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

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let moved = 0;

      if (walkthrough.isActive()) {
        walkthrough.update(dt);
        cam.x = camera.position.x;
        cam.y = camera.position.y;
        cam.z = camera.position.z;
        if (renderer) {
          renderer.setClearColor(new THREE.Color("#F4F3EF"), 1);
          renderer.clear();
          shared.uExposure.value = 0.96;
          renderer.render(scene, camera);
          dirty = false;
        }
        lastP = p;
        raf = requestAnimationFrame(frame);
        return;
      }

      p = still ? target : p + (target - p) * chsDamp(dt, 0.22);
      if (Math.abs(target - p) < 1e-5) p = target;

      const fl = chsFlight(p);
      const c = chsCameraAt(
        fl.f,
        fl.push,
        dEnd,
        mobileViewport ? CHS_START_MOBILE : CHS_START,
      );
      const k = still || !camInit ? 1 : chsDamp(dt, 0.16);
      camInit = true;
      for (const key of ["x", "y", "z", "lx", "ly", "lz"] as const) {
        const d = (c[key] - cam[key]) * k;
        cam[key] += d;
        moved += Math.abs(d);
      }
      camera.position.set(cam.x, cam.y, cam.z);
      camera.lookAt(cam.lx, cam.ly, cam.lz);
      camera.updateMatrixWorld();

      if (portals) {
        portals.updateDoors(dt);
        if (
          portals.doors.some(
            (d) =>
              Math.abs(d.targetAngle - d.currentAngle) > 1e-4 ||
              Math.abs(d.targetGlow - d.currentGlow) > 1e-4,
          )
        ) {
          dirty = true;
        }
      }

      if (p !== lastP) {
        if (p < PORTAL.interactFrom && hoveredDoor) setDoorTargets(null);
      }

      if (renderer && (dirty || moved > 1e-5 || p !== lastP)) {
        renderer.setClearColor(new THREE.Color(HALL_BG), 1);
        renderer.clear();
        shared.uExposure.value = chsLerp(0.92, 0.96, chsSmooth(0, 0.25, p));
        renderer.render(scene, camera);
        dirty = false;
      }
      lastP = p;
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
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
      hallScrollTrigger.kill();
      window.removeEventListener("wheel", onWheelLock);
      window.removeEventListener("touchmove", onTouchLock);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("raw:home-reset", onHomeReset);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onContextLost, false);
      canvas.classList.remove("is-door-hover");
      walkthrough.reset(camera);
      disposables.forEach((d) => d.dispose());
      scene.clear();
      if (renderer) renderer.dispose();
      root.removeAttribute("data-cht-gl");
      refreshScrollTriggers();
    };
  }, [scrollLength, router]);

  return (
    <div
      ref={rootRef}
      className={"cht-root" + (className ? " " + className : "")}
      style={{ background: HALL_BG }}
    >
      <style>{CHT_CSS}</style>
      <div
        ref={trackRef}
        className="cht-track"
        style={{ height: `${scrollLength * 100}svh` }}
      >
        <div ref={stageRef} className="cht-stage">
          <canvas
            ref={canvasRef}
            className="cht-canvas"
            role="img"
            aria-label="Entrada da RAW Galeria de Arte com mural autoral à esquerda, esculturas e planta à direita, corredor iluminado e três portas no fundo: A Galeria, Acervo e Eventos"
          />

          {children ?? null}

          <ul className="cht-sr">
            <li>BEM-VINDO À RAW GALERIA DE ARTE</li>
            {[...CORRIDOR_LEFT, ...CORRIDOR_RIGHT].map((w, i) => (
              <li key={`cor-${i}-${w.src}`}>
                {w.title}, {w.caption}: {w.alt}
              </li>
            ))}
            <li>01 A Galeria — porta para /galeria</li>
            <li>02 Acervo — porta para /acervo</li>
            <li>03 Eventos — porta para /eventos</li>
          </ul>
        </div>
      </div>

      <div
        ref={walkthroughOverlayRef}
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "#F4F3EF",
          opacity: 0,
          display: "none",
          pointerEvents: "none",
          zIndex: 99999,
        }}
      />
    </div>
  );
}