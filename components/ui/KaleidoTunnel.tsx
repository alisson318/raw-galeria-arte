"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  /** Cor base das paredes da galeria (padrão White Cube RAW). */
  tint?: string;
  /** Velocidade do voo, em segmentos por segundo. */
  speed?: number;
  /** Rotação de cada bloco em relação ao anterior (em graus). */
  twist?: number;
  /** Motion blur de 0 (nítido) a 2 (borrado). Padrão baixo para manter os quadros legíveis. */
  blur?: number;
  /** Lista de caminhos de imagem das obras distribuídas ao longo dos blocos e paredes do túnel. */
  artworks?: string[];
  /** Conteúdo sobreposto ao túnel. */
  children?: ReactNode;
  className?: string;
};

const SEGMENT = 2;
const TEX_SIZE = 512;
const MAX_ARTWORKS = 32;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DArray;

uniform vec2 u_res;
uniform float u_z;
uniform float u_seed;
uniform float u_angle;
uniform float u_twist;
uniform float u_shutter;
uniform float u_roll;
uniform float u_spin;
uniform vec2 u_look;
uniform vec2 u_cam;
uniform vec3 u_tint;
uniform float u_time;

uniform sampler2DArray u_artArray;
uniform int u_artCount;

out vec4 color;

const float L = ${SEGMENT.toFixed(1)};
const int SAMPLES = 8;

vec2 r2(vec2 p, float a) {
  float c = cos(a), s = sin(a);
  return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}

float box(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

int artworkLayer(float k, int w) {
  int seg = int(floor(u_seed + k + 0.5));
  int slot = seg * 4 + w;
  int m = slot % u_artCount;
  return m < 0 ? m + u_artCount : m;
}

vec3 wall(float kind, float side, float s, float v, float k, float t) {
  // 0 = direita, 1 = esquerda, 2 = teto, 3 = chão
  int w = kind < 0.5 ? (side > 0.0 ? 0 : 1) : (side > 0.0 ? 2 : 3);
  float aa = 0.004 + t * 0.0025;

  // Iluminação arquitetônica suave para dar volume 3D no branco
  float lit = w == 3 ? 0.98 : (w == 2 ? 0.80 : (w == 0 ? 0.90 : 0.85));
  vec3 wallCol = u_tint * lit;

  // Sombra sutil de oclusão nos cantos onde duas paredes se encontram
  float cornerAO = mix(0.68, 1.0, smoothstep(0.0, 0.36, 1.0 - abs(v)));
  // Sombra bem leve nas junções entre blocos ao longo do túnel
  float seamDist = min(s, L - s);
  float seamAO = mix(0.88, 1.0, smoothstep(0.0, 0.14, seamDist));
  wallCol *= cornerAO * seamAO;

  // Coordenadas centralizadas na parede: x ao longo do túnel, y na largura da parede
  vec2 q = vec2(s - L * 0.5, v);
  // Tamanho do quadro (metade da largura e metade da altura)
  vec2 artHalf = vec2(0.54, 0.54);
  float frameThickness = 0.032;

  // Sombra projetada pelo quadro na parede branca
  vec2 shadowOffset = vec2(0.045, -0.045);
  float dShadow = box(q - shadowOffset, artHalf + vec2(frameThickness));
  float shadowMask = 1.0 - smoothstep(-0.01, 0.09, dShadow);
  wallCol *= mix(1.0, 0.72, shadowMask);

  // Distância para a moldura e para a tela interna
  float dFrame = box(q, artHalf + vec2(frameThickness));
  float dArt = box(q, artHalf);

  vec3 col = wallCol;

  // Moldura fina escura de galeria
  if (dFrame < aa) {
    vec3 frameCol = vec3(0.11, 0.105, 0.10) * (0.75 + 0.25 * lit);
    float frameMask = 1.0 - smoothstep(-aa, aa, dFrame);
    col = mix(col, frameCol, frameMask);
  }

  // Área da obra
  if (dArt < aa) {
    vec2 uv = (q + artHalf) / (2.0 * artHalf);
    // Ajusta orientação para a imagem não ficar invertida
    uv = vec2(uv.x, 1.0 - uv.y);
    if (w == 1) uv.x = 1.0 - uv.x;

    vec3 artCol = u_artCount > 0
      ? texture(u_artArray, vec3(clamp(uv, 0.002, 0.998), float(artworkLayer(k, w)))).rgb
      : mix(u_tint * 0.85, vec3(0.78, 0.76, 0.72), 0.5);

    // Integra levemente a obra à luz do ambiente 3D
    artCol *= (0.86 + 0.14 * lit);

    float artMask = 1.0 - smoothstep(-aa, aa, dArt);
    col = mix(col, artCol, artMask);
  }

  return col;
}

// Face frontal de cada bloco girado (cria o contorno arquitetônico branco/sombra)
vec3 frame(vec2 o, float t) {
  float e = max(abs(o.x), abs(o.y)) - 1.0;
  vec3 base = u_tint * 0.76;
  // Realce sutil na quina interna do bloco
  float rim = exp(-e * 28.0) * 0.12;
  return base + vec3(rim);
}

vec3 trace(vec3 ro, vec3 rd) {
  vec3 fog = mix(u_tint, vec3(0.98, 0.975, 0.965), 0.55);
  if (rd.z <= 0.0) return fog;
  float k = floor(ro.z / L);
  vec3 pos = ro;
  float t = 0.0;
  for (int i = 0; i < 36; i++) {
    float a = u_angle + k * u_twist;
    vec2 o = r2(pos.xy, -a);
    vec2 d = r2(rd.xy, -a);
    float tx = abs(d.x) > 1e-5 ? (sign(d.x) - o.x) / d.x : 1e9;
    float ty = abs(d.y) > 1e-5 ? (sign(d.y) - o.y) / d.y : 1e9;
    float tz = ((k + 1.0) * L - pos.z) / rd.z;
    float tw = min(tx, ty);
    vec3 col;
    if (tw < tz) {
      vec2 h = o + d * tw;
      float s = pos.z + rd.z * tw - k * L;
      t += tw;
      col = tx < ty ? wall(0.0, sign(d.x), s, h.y, k, t) : wall(1.0, sign(d.y), s, h.x, k, t);
      return mix(col, fog, 1.0 - exp(-t * 0.032));
    }
    pos += rd * tz;
    t += tz;
    k += 1.0;
    vec2 o2 = r2(pos.xy, -(u_angle + k * u_twist));
    if (max(abs(o2.x), abs(o2.y)) > 1.0) {
      return mix(frame(o2, t), fog, 1.0 - exp(-t * 0.032));
    }
  }
  return fog;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec2 fc = gl_FragCoord.xy + mod(u_time * 60.0, 64.0) * vec2(5.588238, 5.588238);
  float jitter = fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
  vec3 sum = vec3(0.0);
  for (int i = 0; i < SAMPLES; i++) {
    float f = (float(i) + jitter) / float(SAMPLES);
    vec3 rd = normalize(vec3(uv, 1.05));
    rd.xy = r2(rd.xy, u_roll - u_spin * f);
    rd.yz = r2(rd.yz, u_look.y);
    rd.xz = r2(rd.xz, u_look.x);
    vec3 ro = vec3(u_cam, u_z - u_shutter * f);
    sum += trace(ro, rd);
  }
  vec3 col = sum / float(SAMPLES);
  col = min(col, vec3(1.0));
  // Vinheta bem suave nas bordas para manter foco no centro
  float vig = 1.0 - 0.12 * dot(uv * 0.9, uv * 0.9);
  col *= vig;
  col += (jitter - 0.5) / 255.0;
  color = vec4(col, 1.0);
}`;

const VERTEX = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const hexToRgb = (value: string): [number, number, number] => {
  const n = parseInt(value.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function KaleidoTunnel({
  tint = "#F4F3EF",
  speed = 0.45,
  twist = 7,
  blur = 0.25,
  artworks,
  children,
  className = "",
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const section = useRef<HTMLElement>(null);
  const [gl, setGl] = useState(true);
  const settings = useRef({ tint, speed, twist, blur });
  useEffect(() => {
    settings.current = { tint, speed, twist, blur };
  });

  const artworksKey = artworks ? artworks.slice(0, MAX_ARTWORKS).join("|") : "";

  useEffect(() => {
    const cv = canvas.current!;
    const host = section.current!;
    const ctx = cv.getContext("webgl2", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!ctx) {
      setGl(false);
      return;
    }
    const g = ctx;
    const shader = (type: number, src: string) => {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s));
      return s;
    };
    const program = g.createProgram()!;
    g.attachShader(program, shader(g.VERTEX_SHADER, VERTEX));
    g.attachShader(program, shader(g.FRAGMENT_SHADER, FRAGMENT));
    g.linkProgram(program);
    if (!g.getProgramParameter(program, g.LINK_STATUS)) {
      setGl(false);
      return;
    }
    g.useProgram(program);

    const buffer = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const at = g.getAttribLocation(program, "a_pos");
    g.enableVertexAttribArray(at);
    g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);

    const uniformNames = [
      "u_res",
      "u_z",
      "u_seed",
      "u_angle",
      "u_twist",
      "u_shutter",
      "u_roll",
      "u_spin",
      "u_look",
      "u_cam",
      "u_tint",
      "u_time",
      "u_artArray",
      "u_artCount",
    ];
    const u = Object.fromEntries(uniformNames.map((n) => [n, g.getUniformLocation(program, n)]));

    // Cria texture array WebGL2 (sampler2DArray) para distribuir N obras ao longo do túnel
    const artworkSources = artworksKey ? artworksKey.split("|").filter(Boolean) : [];
    const artCount = artworkSources.length;
    const layerCount = Math.max(1, artCount);
    const texSize = artCount > 0 ? TEX_SIZE : 1;

    const artArrayTex = g.createTexture()!;
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D_ARRAY, artArrayTex);

    // Inicializa todas as camadas com tom neutro quente da galeria enquanto as imagens carregam
    const placeholder = new Uint8Array(texSize * texSize * layerCount * 4);
    for (let p = 0; p < placeholder.length; p += 4) {
      placeholder[p] = 228;
      placeholder[p + 1] = 225;
      placeholder[p + 2] = 218;
      placeholder[p + 3] = 255;
    }
    g.texImage3D(
      g.TEXTURE_2D_ARRAY,
      0,
      g.RGBA8,
      texSize,
      texSize,
      layerCount,
      0,
      g.RGBA,
      g.UNSIGNED_BYTE,
      placeholder,
    );
    g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.generateMipmap(g.TEXTURE_2D_ARRAY);
    g.uniform1i(u.u_artArray, 0);
    g.uniform1i(u.u_artCount, artCount);

    let disposed = false;
    let texturesStarted = false;
    let mipmapDirty = false;
    let mipmapTimer: ReturnType<typeof setTimeout> | null = null;
    let wakeRef: () => void = () => {};

    const flushMipmap = () => {
      if (mipmapTimer !== null) {
        clearTimeout(mipmapTimer);
        mipmapTimer = null;
      }
      if (disposed || !mipmapDirty) return;
      mipmapDirty = false;
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D_ARRAY, artArrayTex);
      g.generateMipmap(g.TEXTURE_2D_ARRAY);
      wakeRef();
    };

    const loadArtworks = () => {
      if (texturesStarted || disposed || artCount === 0) return;
      texturesStarted = true;

      const offscreen = document.createElement("canvas");
      offscreen.width = TEX_SIZE;
      offscreen.height = TEX_SIZE;
      const ctx2d = offscreen.getContext("2d");
      let settledCount = 0;

      const onSettled = () => {
        settledCount += 1;
        if (settledCount >= artCount) {
          flushMipmap();
        } else if (mipmapDirty && mipmapTimer === null) {
          mipmapTimer = setTimeout(flushMipmap, 120);
        }
      };

      artworkSources.forEach((src, layerIdx) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (disposed || !ctx2d) return;
          const iw = img.naturalWidth || img.width;
          const ih = img.naturalHeight || img.height;
          if (iw && ih) {
            // Center-crop proporcional para manter a obra sem distorção no quadro 1:1
            const scale = Math.max(TEX_SIZE / iw, TEX_SIZE / ih);
            const sw = TEX_SIZE / scale;
            const sh = TEX_SIZE / scale;
            const sx = (iw - sw) * 0.5;
            const sy = (ih - sh) * 0.5;

            ctx2d.clearRect(0, 0, TEX_SIZE, TEX_SIZE);
            ctx2d.drawImage(img, sx, sy, sw, sh, 0, 0, TEX_SIZE, TEX_SIZE);

            g.activeTexture(g.TEXTURE0);
            g.bindTexture(g.TEXTURE_2D_ARRAY, artArrayTex);
            g.texSubImage3D(
              g.TEXTURE_2D_ARRAY,
              0,
              0,
              0,
              layerIdx,
              TEX_SIZE,
              TEX_SIZE,
              1,
              g.RGBA,
              g.UNSIGNED_BYTE,
              offscreen,
            );
            mipmapDirty = true;
          }
          onSettled();
        };
        img.onerror = onSettled;
        img.src = src;
      });
    };

    const preloadIo = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          loadArtworks();
          preloadIo.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    preloadIo.observe(host);

    let quality = 0.85;
    const resize = () => {
      const b = host.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
      cv.width = Math.max(1, Math.round(b.width * scale));
      cv.height = Math.max(1, Math.round(b.height * scale));
      g.viewport(0, 0, cv.width, cv.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cam = {
      seg: 0,
      z: 0.4,
      v: 0,
      push: 0,
      roll: 0,
      spin: 0,
      bank: 0,
      look: [0, 0],
      aim: [0, 0],
      hold: 0,
      holding: false,
    };

    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      cam.aim = [
        ((e.clientX - b.left) / b.width) * 2 - 1,
        ((e.clientY - b.top) / b.height) * 2 - 1,
      ];
    };
    const onLeave = () => (cam.aim = [0, 0]);
    const onDown = () => (cam.holding = true);
    const onUp = () => (cam.holding = false);
    const onWheel = (e: WheelEvent) =>
      (cam.push = Math.max(-6, Math.min(6, cam.push + e.deltaY * 0.006)));

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    host.addEventListener("wheel", onWheel, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);
    let frame = 0;
    let last = performance.now();
    const t0 = last;
    let slow = 0;
    let count = 0;
    const watched = host;
    let running = false;
    let onScreen = true;
    let quiet = performance.now() + 1500;
    const wake = () => {
      quiet = performance.now() + 1500;
      if (running || !onScreen) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    wakeRef = wake;
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    watch.observe(watched);
    watched.addEventListener("pointermove", wake, { passive: true });
    watched.addEventListener("pointerdown", wake, { passive: true });
    watched.addEventListener("wheel", wake, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);

    // Múltiplo exato de layerCount para nunca dar salto visual nos índices das obras ao ciclar
    const seedWrap = layerCount * 256;

    const tick = (now: number) => {
      if (!onScreen || (reduced && now > quiet)) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      slow += dt;
      if (++count === 60) {
        const avg = slow / count;
        const next =
          avg > 0.024
            ? Math.max(0.45, quality * 0.85)
            : avg < 0.0175
              ? Math.min(0.85, quality * 1.08)
              : quality;
        if (Math.abs(next - quality) > 0.01) {
          quality = next;
          resize();
        }
        slow = 0;
        count = 0;
      }

      const { tint, speed, twist, blur } = settings.current;
      const calm = reduced ? 0.25 : 1;

      cam.hold += ((cam.holding ? 1 : 0) - cam.hold) * (1 - Math.exp(-dt * (cam.holding ? 2.2 : 3.5)));
      cam.push *= Math.exp(-dt * 1.6);
      const target = (speed + cam.push + cam.hold * 4.0) * calm;
      cam.v += (target - cam.v) * (1 - Math.exp(-dt * 3));
      cam.z += cam.v * dt * SEGMENT;
      while (cam.z >= SEGMENT) {
        cam.z -= SEGMENT;
        cam.seg += 1;
      }
      while (cam.z < 0) {
        cam.z += SEGMENT;
        cam.seg -= 1;
      }

      for (const k of [0, 1]) cam.look[k] += (cam.aim[k] - cam.look[k]) * (1 - Math.exp(-dt * 2.4));
      const twistRad = (twist * Math.PI) / 180;
      cam.spin = reduced ? 0 : (0.08 + Math.abs(cam.v) * 0.04) * Math.sign(twist || 1);
      cam.roll += cam.spin * dt;
      const follow = (cam.seg + cam.z / SEGMENT) * twistRad * 0.5;
      const bank = -cam.look[0] * 0.3;
      const angle = (((cam.seg * twistRad) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const time = (now - t0) / 1000;

      g.uniform2f(u.u_res, cv.width, cv.height);
      g.uniform1f(u.u_z, cam.z);
      g.uniform1f(u.u_seed, ((cam.seg % seedWrap) + seedWrap) % seedWrap);
      g.uniform1f(u.u_angle, angle);
      g.uniform1f(u.u_twist, twistRad);
      g.uniform1f(u.u_shutter, reduced ? 0 : cam.v * SEGMENT * 0.022 * blur);
      g.uniform1f(u.u_roll, ((cam.roll + follow) % (Math.PI * 2)) + bank);
      g.uniform1f(u.u_spin, reduced ? 0 : (cam.spin + cam.v * twistRad * 0.5) * 0.028 * blur * 3);
      g.uniform2f(u.u_look, cam.look[0] * 0.22, -cam.look[1] * 0.14);
      g.uniform2f(u.u_cam, Math.sin(time * 0.31) * 0.14, Math.cos(time * 0.23) * 0.1);
      g.uniform3f(u.u_tint, ...hexToRgb(tint));
      g.uniform1f(u.u_time, time);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    wake();

    return () => {
      disposed = true;
      if (mipmapTimer !== null) clearTimeout(mipmapTimer);
      preloadIo.disconnect();
      cancelAnimationFrame(frame);
      watch.disconnect();
      watched.removeEventListener("pointermove", wake);
      watched.removeEventListener("pointerdown", wake);
      watched.removeEventListener("wheel", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      host.removeEventListener("wheel", onWheel);
      g.deleteTexture(artArrayTex);
      g.deleteBuffer(buffer);
      g.deleteProgram(program);
    };
  }, [artworksKey]);

  return (
    <section
      ref={section}
      className={`relative overflow-hidden select-none ${className}`}
      style={{ background: tint }}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`absolute inset-0 size-full ${gl ? "" : "hidden"}`}
      />
      <div className="relative z-10 size-full">{children}</div>
    </section>
  );
}

export default KaleidoTunnel;
