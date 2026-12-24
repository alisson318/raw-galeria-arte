"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import * as THREE from "three";
import {
  ARTWORKS,
  cashDiscountPrice,
  formatBRL,
  type Artwork,
} from "./prints-data";
import { MobileMenu } from "@/components/ui/MobileMenu";

const SMALL_QUERY =
  "(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)";
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

const R = 18;
const RIN = 12.2;
const WALL_H = 6.2;
const PY = 1.95;
const STEP = (2 * Math.PI) / 36;
const ART_COUNT = ARTWORKS.length;

const ACCORDION = [
  {
    title: "Autenticidade e Curadoria",
    body: "Cada obra do acervo RAW Galeria de Arte é original, selecionada pela curadoria em Maringá e acompanha certificado de autenticidade assinado.",
  },
  {
    title: "Envio e Retirada",
    body: "Retirada presencial na galeria em Maringá ou envio seguro para todo o Brasil em embalagem sob medida, com prazo alinhado diretamente com nossa curadoria.",
  },
  {
    title: "Pagamento e Atendimento",
    body: "Parcelamento em até 5x sem juros ou 5% de desconto para pagamento à vista. Nossa equipe também auxilia na escolha da obra ideal para o seu ambiente.",
  },
] as const;

type View = "room" | "page" | "list";
type Wall = "outer" | "inner";
type Pose = { th: number; r: number; yaw: number; y: number; pitch: number };
type Phase = "pre" | "intro" | "walk" | "focus";

/** Maps legacy / unknown view tokens (e.g. ?view=museu) to a valid View. */
function normalizeView(value: string | null | undefined): View {
  if (value === "list" || value === "lista") return "list";
  if (value === "page") return "page";
  // "museu", "galeria", "room", missing, or anything else → gallery default
  return "room";
}

type PrintData = {
  printIndex: number;
  wall: Wall;
  angle: number;
  slot: number;
  pw: number;
  ph: number;
};

type BagLine = {
  id: string;
  artworkIndex: number;
  fresh: boolean;
};

type GalleryApi = {
  destroy: () => void;
  step: (direction: number) => void;
  stepBackIfFocused: () => void;
  returnToPrint: (printIndex: number | null) => void;
};

function isSmallScreen() {
  return window.matchMedia(SMALL_QUERY).matches;
}

function prefersReduced() {
  return window.matchMedia(REDUCE_QUERY).matches;
}

function nearestAngle(current: number, angle: number) {
  const tau = Math.PI * 2;
  return angle + Math.round((current - angle) / tau) * tau;
}

function walkPose(theta: number): Pose {
  const small = isSmallScreen();
  return {
    th: theta,
    r: small ? 15.4 : 15.6,
    yaw: small ? -0.42 : -0.3,
    y: small ? 1.9 : 1.92,
    pitch: small ? -0.1 : -0.12,
  };
}

function focusPose(wall: Wall, theta: number): Pose {
  const small = isSmallScreen();
  if (wall === "outer") {
    return {
      th: theta,
      r: small ? R - 5.2 : R - 4.26,
      yaw: Math.PI / 2,
      y: small ? PY - 1.05 : PY - 0.52,
      pitch: 0,
    };
  }
  return {
    th: theta,
    r: small ? RIN + 5.2 : RIN + 4.26,
    yaw: -Math.PI / 2,
    y: small ? PY - 1.05 : PY - 0.52,
    pitch: 0,
  };
}

function easeOut(t: number, power: number) {
  return 1 - Math.pow(1 - t, power);
}

function startAngle() {
  return isSmallScreen() ? 0.14 + 0.9 * STEP : 0.14;
}

function dimsFor(artwork: Artwork): { pw: number; ph: number } {
  const ratio = artwork.aspectRatio;
  if (Math.abs(ratio - 1) < 0.02) {
    return { pw: 1.48, ph: 1.48 };
  }
  const ph = Math.min(1.83, 1.52 / ratio);
  return { pw: ph * ratio, ph };
}

function Glyph({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function ArtworkVisual({
  artwork,
  className,
}: {
  artwork: Artwork;
  className?: string;
}) {
  if (artwork.images.length === 4) {
    return (
      <div
        className={className ? `artwork-visual is-grid ${className}` : "artwork-visual is-grid"}
        style={{ aspectRatio: String(artwork.aspectRatio) }}
      >
        <div className="pulso-grid">
          {artwork.images.map((src, index) => (
            <img
              key={src}
              src={src}
              alt={`${artwork.title} — peça ${index + 1}`}
              className="pulso-cell"
              draggable={false}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={className ? `artwork-visual ${className}` : "artwork-visual"}
      style={{ aspectRatio: String(artwork.aspectRatio) }}
    >
      <img
        src={artwork.images[0]}
        alt={artwork.title}
        className="artwork-img"
        draggable={false}
      />
    </div>
  );
}

function AccordionRow({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  const copyRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const el = copyRef.current;
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [body]);

  return (
    <div className={open ? "acc is-open" : "acc"}>
      <button
        type="button"
        className="acc-row"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{title}</span>
        <span className="acc-plus" aria-hidden="true">
          +
        </span>
      </button>
      <div className="acc-body" style={{ height: open ? height : 0 }}>
        <div ref={copyRef} className="acc-copy">
          {body}
        </div>
      </div>
    </div>
  );
}

function boxAtRest(page: HTMLElement, el: HTMLElement) {
  const pageBox = page.getBoundingClientRect();
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  const seen = new Set<HTMLElement>();
  while (node && node !== page && !seen.has(node)) {
    seen.add(node);
    x += node.offsetLeft;
    y += node.offsetTop;
    const next: Element | null = node.offsetParent;
    if (!(next instanceof HTMLElement)) break;
    node = next;
  }
  return new DOMRect(pageBox.left + x, pageBox.top + y, el.offsetWidth, el.offsetHeight);
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function composePulsoTexture(
  images: HTMLImageElement[],
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d context unavailable");
  ctx.clearRect(0, 0, 1024, 1024);
  const gap = 48;
  const cell = (1024 - gap * 3) / 2;
  const slots: Array<[number, number]> = [
    [gap, gap],
    [gap * 2 + cell, gap],
    [gap, gap * 2 + cell],
    [gap * 2 + cell, gap * 2 + cell],
  ];
  images.forEach((img, index) => {
    const [x, y] = slots[index] ?? slots[0];
    ctx.drawImage(img, x, y, cell, cell);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function mountGallery(options: {
  gallery: HTMLElement;
  veil: HTMLElement;
  root: HTMLElement;
  pill: HTMLElement;
  getView: () => View;
  onOpenPrint: (printIndex: number, from: DOMRect) => void;
  onFocusChange: (focused: boolean) => void;
  onActivePrint: (printIndex: number) => void;
  onWalkInteract?: () => void;
}): GalleryApi {
  const {
    gallery,
    veil,
    root,
    pill,
    getView,
    onOpenPrint,
    onFocusChange,
    onActivePrint,
    onWalkInteract,
  } = options;
  const notifyWalkInteract = () => {
    onWalkInteract?.();
  };

  let disposed = false;
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackG = <T extends THREE.BufferGeometry>(geometry: T) => {
    geometries.push(geometry);
    return geometry;
  };
  const trackM = <T extends THREE.Material>(material: T) => {
    materials.push(material);
    return material;
  };
  const trackT = <T extends THREE.Texture>(texture: T) => {
    textures.push(texture);
    return texture;
  };

  const getTargetPixelRatio = () => {
    const isMobileViewport = window.matchMedia("(max-width: 767px)").matches;
    return Math.min(window.devicePixelRatio || 1, isMobileViewport ? 2.5 : 2);
  };

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(getTargetPixelRatio());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0xede7de, 1);
  gallery.insertBefore(renderer.domElement, veil);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xede7de);
  scene.fog = new THREE.Fog(0xede7de, 15, 54);
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0xe5dcd0, 1.55));
  scene.add(new THREE.AmbientLight(0xfff8ee, 0.55));

  const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);

  const makeCanvas = (
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void,
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d context unavailable");
    draw(ctx, canvas);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return trackT(texture);
  };

  const verticalGradient = (stops: Array<[number, string]>) =>
    makeCanvas(4, 256, (ctx, canvas) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      for (const [stop, color] of stops) gradient.addColorStop(stop, color);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    });

  const outerWall = new THREE.Mesh(
    trackG(new THREE.CylinderGeometry(R, R, WALL_H, 160, 1, true)),
    trackM(
      new THREE.MeshBasicMaterial({
        map: verticalGradient([
          [0, "#DFD8CE"],
          [0.1, "#EFEAE2"],
          [0.26, "#F6F2EB"],
          [0.7, "#F3EFE8"],
          [0.93, "#E4DDD3"],
          [0.984, "#CFC7BC"],
          [0.99, "#6E655B"],
          [1, "#585048"],
        ]),
        side: THREE.BackSide,
      }),
    ),
  );
  outerWall.position.y = 3.1;
  scene.add(outerWall);

  const innerWall = new THREE.Mesh(
    trackG(new THREE.CylinderGeometry(RIN, RIN, WALL_H, 120, 1, true)),
    trackM(
      new THREE.MeshBasicMaterial({
        map: verticalGradient([
          [0, "#D9D1C7"],
          [0.1, "#EAE4DB"],
          [0.28, "#F2EDE5"],
          [0.72, "#EEE8E0"],
          [0.93, "#DDD5CA"],
          [0.984, "#C7BEB2"],
          [0.99, "#665E54"],
          [1, "#514A42"],
        ]),
        side: THREE.FrontSide,
      }),
    ),
  );
  innerWall.position.y = 3.1;
  scene.add(innerWall);

  const floorTex = makeCanvas(1024, 1024, (ctx) => {
    const inner = 512 * (12.2 / 18);
    const gradient = ctx.createRadialGradient(512, 512, inner, 512, 512, 512);
    gradient.addColorStop(0, "#A69E93");
    gradient.addColorStop(0.09, "#BFB7AC");
    gradient.addColorStop(0.5, "#CCC4B9");
    gradient.addColorStop(0.91, "#BDB5AA");
    gradient.addColorStop(1, "#A1998E");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 1024);

    const grain = document.createElement("canvas");
    grain.width = 1024;
    grain.height = 1024;
    const grainCtx = grain.getContext("2d");
    if (!grainCtx) return;
    const speckle = grainCtx.createImageData(1024, 1024);
    const data = speckle.data;
    for (let i = 0; i < data.length; i += 4) {
      const value = (Math.random() * 255) | 0;
      data[i] = value;
      data[i + 1] = value;
      data[i + 2] = value;
      data[i + 3] = 255;
    }
    grainCtx.putImageData(speckle, 0, 0);
    ctx.save();
    ctx.globalAlpha = 0.025;
    ctx.drawImage(grain, 0, 0);
    ctx.restore();
  });
  const floor = new THREE.Mesh(
    trackG(new THREE.CircleGeometry(R, 160)),
    trackM(new THREE.MeshBasicMaterial({ map: floorTex })),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    trackG(new THREE.CircleGeometry(R, 160)),
    trackM(new THREE.MeshBasicMaterial({ color: 0xe9e2d8, side: THREE.BackSide })),
  );
  ceiling.rotation.x = -Math.PI / 2;
  ceiling.position.y = WALL_H;
  scene.add(ceiling);

  const haloTex = makeCanvas(256, 256, (ctx) => {
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(255, 249, 240, 0.55)");
    gradient.addColorStop(0.3, "rgba(255, 249, 240, 0.55)");
    gradient.addColorStop(1, "rgba(255, 249, 240, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  });
  const shadowTex = makeCanvas(256, 256, (ctx) => {
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(38, 28, 18, 0.24)");
    gradient.addColorStop(0.28, "rgba(38, 28, 18, 0.24)");
    gradient.addColorStop(1, "rgba(38, 28, 18, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  });

  const haloMat = trackM(
    new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      fog: true,
    }),
  );
  const shadowMat = trackM(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    }),
  );
  const woodFrameMat = trackM(new THREE.MeshBasicMaterial({ color: 0xc2b29b }));
  const slimFrameMat = trackM(new THREE.MeshBasicMaterial({ color: 0xd8d1c7 }));
  const placeholderMat = trackM(new THREE.MeshBasicMaterial({ color: 0xf4f0e9 }));
  const labelMats = ARTWORKS.map(() =>
    trackM(
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
      }),
    ),
  );

  const printMeshes: THREE.Mesh[] = [];
  const outerMeshes: THREE.Mesh[] = [];
  const labelGeo = trackG(new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640));

  const addPrint = (
    angle: number,
    radius: number,
    look: THREE.Vector3,
    printIndex: number,
    wall: Wall,
    slot: number,
  ) => {
    const artwork = ARTWORKS[printIndex];
    const { pw, ph } = dimsFor(artwork);
    const group = new THREE.Group();
    group.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
    scene.add(group);
    group.lookAt(look);

    const halo = new THREE.Mesh(
      trackG(new THREE.PlaneGeometry(2.1 * pw, 1.75 * ph)),
      haloMat,
    );
    halo.position.set(0, PY + 0.05, 0.005);
    group.add(halo);

    const shadow = new THREE.Mesh(
      trackG(new THREE.PlaneGeometry(1.25 * pw, 1.18 * ph)),
      shadowMat,
    );
    shadow.position.set(0.06, PY - 0.07, 0.01);
    group.add(shadow);

    const isQuad = artwork.images.length === 4;
    if (!isQuad) {
      if (artwork.hasOwnFrame) {
        const frame = new THREE.Mesh(
          trackG(new THREE.BoxGeometry(pw + 0.02, ph + 0.02, 0.04)),
          slimFrameMat,
        );
        frame.position.set(0, PY, 0.04);
        group.add(frame);
      } else {
        const frame = new THREE.Mesh(
          trackG(new THREE.BoxGeometry(pw + 0.07, ph + 0.07, 0.06)),
          woodFrameMat,
        );
        frame.position.set(0, PY, 0.045);
        group.add(frame);
      }
    }

    const print = new THREE.Mesh(
      trackG(new THREE.PlaneGeometry(pw, ph)),
      placeholderMat,
    );
    print.position.set(0, PY, isQuad ? 0.05 : 0.077);
    print.userData = { printIndex, wall, angle, slot, pw, ph } satisfies PrintData;
    group.add(print);
    printMeshes.push(print);
    if (wall === "outer") outerMeshes.push(print);

    const label = new THREE.Mesh(labelGeo, labelMats[printIndex]);
    label.position.set(-pw / 2 + 0.46, PY - ph / 2 - 0.42, 0.02);
    group.add(label);
  };

  for (let s = 0; s < 36; s += 1) {
    const angle = s * STEP;
    addPrint(angle, 17.98, new THREE.Vector3(0, 0, 0), s % ART_COUNT, "outer", s);
  }
  for (let k = 0; k < 24; k += 1) {
    const angle = (k + 0.5) * ((2 * Math.PI) / 24);
    const x = 12.22 * Math.cos(angle);
    const z = 12.22 * Math.sin(angle);
    addPrint(
      angle,
      12.22,
      new THREE.Vector3(x * 2, 0, z * 2),
      (k + 4) % ART_COUNT,
      "inner",
      k,
    );
  }

  const fontFamily = (variable: string, fallback: string) => {
    const raw = getComputedStyle(root).getPropertyValue(variable).trim();
    const first = raw.split(",")[0]?.trim().replace(/^["']|["']$/g, "");
    const name = first || fallback;
    return /\s/.test(name) ? `"${name}"` : name;
  };

  const drawLabels = () => {
    const serif = fontFamily("--font-newsreader", "Newsreader");
    const mono = fontFamily("--font-dm-mono", "DM Mono");
    const anisotropy = renderer.capabilities.getMaxAnisotropy();
    ARTWORKS.forEach((artwork, index) => {
      const logicalW = 640;
      const logicalH = 260;
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = logicalW * scale;
      canvas.height = logicalH * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.fillStyle = "#1A1816";
      ctx.textBaseline = "alphabetic";
      ctx.font = `500 56px ${serif}, Newsreader, Georgia, serif`;
      ctx.fillText(artwork.artist, 30, 82);
      ctx.font = `italic 400 52px ${serif}, Newsreader, Georgia, serif`;
      ctx.fillText(artwork.title, 30, 148);
      ctx.globalAlpha = 0.6;
      ctx.font = `400 28px ${mono}, "DM Mono", ui-monospace, monospace`;
      ctx.fillText(
        `${artwork.technique.toUpperCase()} · ${artwork.dimensions.toUpperCase()}`,
        30,
        215,
      );
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = anisotropy;
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
      const material = labelMats[index];
      const previous = material.map;
      material.map = texture;
      material.needsUpdate = true;
      if (previous) {
        previous.dispose();
        const at = textures.indexOf(previous);
        if (at >= 0) textures.splice(at, 1);
      }
      trackT(texture);
    });
  };

  const applyArtworkTextures = async () => {
    const anisotropy = renderer.capabilities.getMaxAnisotropy();
    const loader = new THREE.TextureLoader();
    const mats = await Promise.all(
      ARTWORKS.map(async (artwork) => {
        try {
          if (artwork.images.length === 4) {
            const imgs = await Promise.all(artwork.images.map((src) => loadImage(src)));
            const texture = composePulsoTexture(imgs, anisotropy);
            trackT(texture);
            return trackM(new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
          }
          const texture = await new Promise<THREE.Texture>((resolve, reject) => {
            loader.load(artwork.images[0], resolve, undefined, reject);
          });
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = anisotropy;
          texture.generateMipmaps = true;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.needsUpdate = true;
          trackT(texture);
          return trackM(new THREE.MeshBasicMaterial({ map: texture }));
        } catch {
          return placeholderMat;
        }
      }),
    );
    for (const mesh of printMeshes) {
      const data = mesh.userData as PrintData;
      mesh.material = mats[data.printIndex];
    }
  };

  let resolveAssets: () => void = () => {};
  const assetsReady = new Promise<void>((resolve) => {
    resolveAssets = resolve;
  });
  applyArtworkTextures()
    .catch(() => undefined)
    .finally(() => resolveAssets());

  let th = 0;
  let r = 15.6;
  let yaw = -0.3;
  let y = 1.92;
  let pitch = -0.12;
  let target = 0;
  let phase: Phase = "pre";
  let booted = false;
  let intro: { from: Pose; to: Pose; t0: number; dur: number } | null = null;
  let glide: { from: Pose; to: Pose; t0: number; dur: number } | null = null;
  let focused: { mesh: THREE.Mesh; settled: boolean } | null = null;
  let hoverFocused = false;
  let down: {
    x: number;
    y: number;
    target: number;
    moved: boolean;
    id: number;
    suppress: boolean;
  } | null = null;

  const look = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const corner = new THREE.Vector3();

  const applyCamera = () => {
    camera.position.set(r * Math.cos(th), y, r * Math.sin(th));
    const dx = Math.cos(yaw) * Math.sin(th) + Math.sin(yaw) * Math.cos(th);
    const dz = Math.cos(yaw) * -Math.cos(th) + Math.sin(yaw) * Math.sin(th);
    look.set(camera.position.x + dx, camera.position.y + pitch, camera.position.z + dz);
    camera.lookAt(look);
  };

  const applySize = () => {
    const width = gallery.clientWidth || window.innerWidth;
    const height = gallery.clientHeight || window.innerHeight;
    camera.fov = width >= height ? 56 : 70;
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTargetPixelRatio());
    renderer.setSize(width, height, true);
  };

  const holdWalkShape = () => {
    const pose = walkPose(th);
    r = pose.r;
    yaw = pose.yaw;
    y = pose.y;
    pitch = pose.pitch;
  };

  const holdFocusShape = () => {
    if (!focused) return;
    const data = focused.mesh.userData as PrintData;
    const pose = focusPose(data.wall, th);
    r = pose.r;
    yaw = pose.yaw;
    y = pose.y;
    pitch = pose.pitch;
  };

  const onResize = () => {
    applySize();
    if (glide || intro || phase === "pre") return;
    if (phase === "walk") holdWalkShape();
    else if (phase === "focus") holdFocusShape();
  };

  applySize();
  const opening = walkPose(startAngle());
  th = opening.th + 0.16;
  r = opening.r - 0.35;
  yaw = opening.yaw;
  y = opening.y;
  pitch = opening.pitch;
  target = opening.th;
  applyCamera();

  const projectMesh = (mesh: THREE.Mesh) => {
    mesh.updateWorldMatrix(true, false);
    const data = mesh.userData as PrintData;
    const bounds = renderer.domElement.getBoundingClientRect();
    const hw = data.pw / 2;
    const hh = data.ph / 2;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const [lx, ly] of [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh],
    ] as const) {
      corner.set(lx, ly, 0).applyMatrix4(mesh.matrixWorld);
      corner.project(camera);
      const sx = (corner.x * 0.5 + 0.5) * bounds.width + bounds.left;
      const sy = (-corner.y * 0.5 + 0.5) * bounds.height + bounds.top;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }
    return new DOMRect(minX, minY, maxX - minX, maxY - minY);
  };

  const raycast = (clientX: number, clientY: number) => {
    const bounds = renderer.domElement.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return undefined;
    pointer.x = ((clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(printMeshes, false)[0];
    return hit?.object as THREE.Mesh | undefined;
  };

  const updatePill = () => {
    const visible = phase === "focus" && focused && getView() === "room";
    if (!visible || !focused) {
      pill.classList.remove("is-on");
      return;
    }
    if (isSmallScreen()) {
      const rect = projectMesh(focused.mesh);
      pill.style.left = `${rect.left + rect.width / 2}px`;
      pill.style.top = `${rect.top + rect.height * 0.55}px`;
      pill.classList.add("is-on");
      return;
    }
    pill.classList.toggle("is-on", hoverFocused && focused.settled);
  };

  const updateHover = (clientX: number, clientY: number) => {
    if (getView() !== "room") {
      gallery.classList.remove("is-pointer");
      hoverFocused = false;
      return;
    }
    const mesh = raycast(clientX, clientY);
    gallery.classList.toggle("is-pointer", Boolean(mesh));
    hoverFocused = Boolean(focused?.settled && mesh === focused.mesh);
    if (hoverFocused && !isSmallScreen()) {
      pill.style.left = `${clientX}px`;
      pill.style.top = `${clientY}px`;
    }
  };

  const playTextIntro = (reduce: boolean) => {
    const lines = [...root.querySelectorAll<HTMLElement>("[data-reveal='line']")];
    const nav = [...root.querySelectorAll<HTMLElement>(".nav > *")];
    [...lines, ...nav].forEach((el, index) => {
      const isLine = el.hasAttribute("data-reveal");
      el.animate(
        isLine
          ? [{ transform: "translateY(105%)" }, { transform: "translateY(0%)" }]
          : [{ opacity: 0 }, { opacity: 1 }],
        {
          duration: reduce ? 0 : 1000,
          delay: reduce ? 0 : 250 + index * 60,
          easing: "cubic-bezier(.2,.7,.2,1)",
          fill: "both",
        },
      );
    });
  };

  const startGlide = (to: Pose) => {
    glide = {
      from: { th, r, yaw, y, pitch },
      to,
      t0: performance.now(),
      dur: prefersReduced() ? 0 : 950,
    };
  };

  const cancelIntro = () => {
    if (!intro) return;
    th = intro.to.th;
    r = intro.to.r;
    yaw = intro.to.yaw;
    y = intro.to.y;
    pitch = intro.to.pitch;
    target = th;
    intro = null;
    phase = "walk";
  };

  const stepBack = () => {
    if (phase !== "focus") return;
    focused = null;
    hoverFocused = false;
    onFocusChange(false);
    intro = null;
    const theta = th + startAngle();
    target = theta;
    phase = "walk";
    startGlide(walkPose(theta));
  };

  const beginFocus = (mesh: THREE.Mesh) => {
    intro = null;
    const data = mesh.userData as PrintData;
    focused = { mesh, settled: false };
    hoverFocused = false;
    phase = "focus";
    onFocusChange(true);
    onActivePrint(data.printIndex);
    startGlide(focusPose(data.wall, nearestAngle(th, data.angle)));
  };

  const nearestOuter = (printIndex: number | null, theta: number) => {
    let best = outerMeshes[0];
    let bestDist = Infinity;
    for (const mesh of outerMeshes) {
      const data = mesh.userData as PrintData;
      if (printIndex != null && data.printIndex !== printIndex) continue;
      const dist = Math.abs(nearestAngle(theta, data.angle) - theta);
      if (dist < bestDist) {
        bestDist = dist;
        best = mesh;
      }
    }
    return best;
  };

  const boot = () => {
    if (booted || disposed) return;
    booted = true;
    try {
      drawLabels();
    } catch {
      /* labels redraw when fonts finish */
    }
    const reduce = prefersReduced();
    playTextIntro(reduce);
    root.classList.remove("booting");
    veil.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: reduce ? 0 : 900,
      easing: "ease-out",
      fill: "forwards",
    });
    const end = walkPose(startAngle());
    const from = { ...end, th: end.th + 0.16, r: end.r - 0.35 };
    th = from.th;
    r = from.r;
    yaw = from.yaw;
    y = from.y;
    pitch = from.pitch;
    target = end.th;
    phase = "intro";
    intro = { from, to: end, t0: performance.now(), dur: reduce ? 0 : 1400 };
  };

  let failsafe = 0;
  const fontsReady = document.fonts.ready.then(() => {
    if (!disposed && booted) drawLabels();
  });
  failsafe = window.setTimeout(boot, 4000);
  Promise.all([assetsReady, fontsReady]).then(() => {
    window.clearTimeout(failsafe);
    boot();
  });

  const tickIntro = (now: number) => {
    if (!intro) return;
    const t = intro.dur <= 0 ? 1 : Math.min(1, (now - intro.t0) / intro.dur);
    const eased = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
    th = intro.from.th + (intro.to.th - intro.from.th) * eased;
    r = intro.from.r + (intro.to.r - intro.from.r) * eased;
    yaw = intro.to.yaw;
    y = intro.to.y;
    pitch = intro.to.pitch;
    if (t >= 1) {
      th = intro.to.th;
      r = intro.to.r;
      intro = null;
      phase = "walk";
    }
  };

  const tickGlide = (now: number) => {
    if (!glide) return;
    const t = glide.dur <= 0 ? 1 : Math.min(1, (now - glide.t0) / glide.dur);
    const from = glide.from;
    const to = glide.to;
    th = from.th + (to.th - from.th) * easeOut(t, 4);
    yaw = from.yaw + (to.yaw - from.yaw) * easeOut(t, 2);
    r = from.r + (to.r - from.r) * easeOut(t, 3);
    y = from.y + (to.y - from.y) * easeOut(t, 3);
    pitch = from.pitch + (to.pitch - from.pitch) * easeOut(t, 3);
    if (t >= 1) {
      th = to.th;
      r = to.r;
      yaw = to.yaw;
      y = to.y;
      pitch = to.pitch;
      glide = null;
      if (phase === "focus" && focused) focused.settled = true;
    }
  };

  let last = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (intro) tickIntro(now);
    else if (glide) tickGlide(now);
    else if (phase === "walk") {
      const k = prefersReduced() ? 1 : 1 - Math.exp(-dt / 0.36);
      th += (target - th) * k;
    }
    applyCamera();
    renderer.render(scene, camera);
    updatePill();
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  const onPointerDown = (event: PointerEvent) => {
    if (!booted || event.button !== 0 || getView() !== "room") return;
    down = {
      x: event.clientX,
      y: event.clientY,
      target,
      moved: false,
      id: event.pointerId,
      suppress: false,
    };
    gallery.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (down && event.pointerId === down.id && getView() === "room") {
      const dx = event.clientX - down.x;
      const dy = event.clientY - down.y;
      if (!down.moved && Math.hypot(dx, dy) > 6) {
        down.moved = true;
        gallery.classList.add("is-grabbing");
        notifyWalkInteract();
        if (intro) cancelIntro();
        if (phase === "focus") {
          down.suppress = true;
          stepBack();
        }
      }
      if (down.moved && !down.suppress && phase === "walk" && !glide) {
        const scale = isSmallScreen() ? 0.0042 : 0.0022;
        const delta = (Math.abs(dx) > Math.abs(dy) ? dx : dy) * scale;
        target = down.target + delta;
      }
    }
    updateHover(event.clientX, event.clientY);
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!down || event.pointerId !== down.id) return;
    const moved = down.moved;
    down = null;
    gallery.classList.remove("is-grabbing");
    if (moved || !booted || getView() !== "room") return;
    const mesh = raycast(event.clientX, event.clientY);
    if (phase === "focus" && focused) {
      if (mesh === focused.mesh) {
        if (!focused.settled) return;
        onOpenPrint((focused.mesh.userData as PrintData).printIndex, projectMesh(focused.mesh));
        return;
      }
      if (mesh) {
        beginFocus(mesh);
        return;
      }
      stepBack();
      return;
    }
    if (intro) cancelIntro();
    if (mesh) beginFocus(mesh);
  };

  const onWheel = (event: WheelEvent) => {
    if (getView() !== "room") return;
    event.preventDefault();
    if (!booted) return;
    if (intro) cancelIntro();
    if (phase === "focus") {
      stepBack();
      return;
    }
    notifyWalkInteract();
    const multiplier = event.deltaMode === 1 ? 33 : 1;
    target += -event.deltaY * 0.0016 * multiplier;
  };

  const smallQuery = window.matchMedia(SMALL_QUERY);
  gallery.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  gallery.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("resize", onResize);
  smallQuery.addEventListener("change", onResize);

  return {
    destroy() {
      disposed = true;
      window.clearTimeout(failsafe);
      cancelAnimationFrame(raf);
      gallery.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      gallery.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      smallQuery.removeEventListener("change", onResize);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
    step(direction: number) {
      if (!booted) return;
      notifyWalkInteract();
      if (intro) cancelIntro();
      if (phase === "focus") {
        stepBack();
        return;
      }
      const offset = startAngle();
      target = (Math.round((target - offset) / STEP) - direction) * STEP + offset;
    },
    stepBackIfFocused() {
      if (phase === "focus") stepBack();
    },
    returnToPrint(printIndex: number | null) {
      if (!booted) return;
      const mesh = nearestOuter(printIndex, th);
      if (mesh) beginFocus(mesh);
    },
  };
}

export default function AcervoPage() {
  const galleryRef = useRef<HTMLElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const flyerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const apiRef = useRef<GalleryApi | null>(null);
  const viewRef = useRef<View>("room");
  const lastPrintRef = useRef<number | null>(null);
  const previousViewRef = useRef<Exclude<View, "page">>("room");
  const previousScrollRef = useRef(0);

  const [view, setView] = useState<View>("room");
  const [hintFocus, setHintFocus] = useState(false);
  const [hintQuiet, setHintQuiet] = useState(false);
  const hintQuietTimerRef = useRef(0);
  const pulseHintQuietRef = useRef(() => {});
  pulseHintQuietRef.current = () => {
    setHintQuiet(true);
    window.clearTimeout(hintQuietTimerRef.current);
    hintQuietTimerRef.current = window.setTimeout(() => {
      setHintQuiet(false);
    }, 450);
  };
  const [printIndex, setPrintIndex] = useState(0);
  const [flight, setFlight] = useState<{
    nonce: number;
    from: DOMRect | null;
    smooth: boolean;
  } | null>(null);
  const [imageIn, setImageIn] = useState(false);
  const [detailsOn, setDetailsOn] = useState(false);
  const [bag, setBag] = useState<BagLine[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const rememberReturnView = useCallback(() => {
    const current = viewRef.current;
    if (current === "page") return;
    previousViewRef.current = current;
    if (current === "list") {
      previousScrollRef.current = document.getElementById("list")?.scrollTop ?? 0;
    } else {
      previousScrollRef.current = 0;
    }
  }, []);

  const goBackFromDetail = useCallback(() => {
    if (viewRef.current !== "page") return;
    const target = previousViewRef.current;
    const scrollTop = previousScrollRef.current;
    setFlight(null);
    setDetailsOn(false);
    setImageIn(false);
    setSearchOpen(false);

    const safeTarget = normalizeView(target);

    if (safeTarget === "list") {
      viewRef.current = "list";
      setView("list");
      requestAnimationFrame(() => {
        const list = document.getElementById("list");
        if (list) list.scrollTop = scrollTop;
      });
      return;
    }

    viewRef.current = "room";
    setView("room");
    apiRef.current?.returnToPrint(lastPrintRef.current);
  }, []);

  const artwork = ARTWORKS[printIndex];
  const count = bag.length;
  const subtotal = bag.reduce((sum, line) => sum + ARTWORKS[line.artworkIndex].price, 0);
  const inBag = bag.some((line) => line.artworkIndex === printIndex);
  const collection = [1, 2, 3, 4].map((offset) => (printIndex + offset) % ART_COUNT);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ARTWORKS.map((item, index) => ({ item, index }));
    return ARTWORKS.map((item, index) => ({ item, index })).filter(({ item }) => {
      const hay = `${item.title} ${item.artist} ${item.technique}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previousHtml = html.style.overflow;
    const previousBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = previousHtml;
      body.style.overflow = previousBody;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("view") ?? params.get("mode");
    if (!raw) return;
    // Legacy MUSEU links / bookmarks → gallery; never leave a blank museu screen.
    if (normalizeView(raw) === "room" && viewRef.current !== "room") {
      viewRef.current = "room";
      setView("room");
    }
    if (raw === "museu") {
      params.delete("view");
      params.delete("mode");
      const qs = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`,
      );
    }
  }, []);

  useEffect(() => {
    const gallery = galleryRef.current;
    const veil = veilRef.current;
    const pill = pillRef.current;
    const root = gallery?.closest(".zestwell-root");
    if (!gallery || !veil || !pill || !(root instanceof HTMLElement)) return;

    const api = mountGallery({
      gallery,
      veil,
      root,
      pill,
      getView: () => viewRef.current,
      onOpenPrint: (index, from) => {
        rememberReturnView();
        lastPrintRef.current = index;
        setImageIn(false);
        setDetailsOn(false);
        setPrintIndex(index);
        viewRef.current = "page";
        setView("page");
        setFlight((current) => ({
          nonce: (current?.nonce ?? 0) + 1,
          from,
          smooth: false,
        }));
      },
      onFocusChange: setHintFocus,
      onActivePrint: (index) => {
        lastPrintRef.current = index;
      },
      onWalkInteract: () => pulseHintQuietRef.current(),
    });
    apiRef.current = api;
    return () => {
      window.clearTimeout(hintQuietTimerRef.current);
      api.destroy();
      apiRef.current = null;
    };
  }, [rememberReturnView]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        viewRef.current = "list";
        setView("list");
        return;
      }
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (event.key === "Escape") {
        if (searchOpen) {
          setSearchOpen(false);
          return;
        }
        if (drawerOpen) {
          setDrawerOpen(false);
          return;
        }
        if (view === "page") {
          goBackFromDetail();
          return;
        }
        if (view === "room") apiRef.current?.stepBackIfFocused();
        return;
      }
      if (view !== "room" || drawerOpen) return;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        if (!event.repeat) apiRef.current?.step(1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!event.repeat) apiRef.current?.step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, drawerOpen, searchOpen, goBackFromDetail]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  useEffect(() => {
    if (!bag.some((line) => line.fresh)) return;
    const delay = prefersReduced() ? 0 : 800;
    const timer = window.setTimeout(() => {
      setBag((lines) => lines.map((line) => (line.fresh ? { ...line, fresh: false } : line)));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [bag]);

  useEffect(() => {
    if (!flight) return;
    const delay = prefersReduced() ? 0 : 1000;
    const timer = window.setTimeout(() => setDetailsOn(true), delay);
    return () => window.clearTimeout(timer);
  }, [flight]);

  useLayoutEffect(() => {
    if (!flight) return;
    const page = pageRef.current;
    const hero = heroRef.current;
    const flyer = flyerRef.current;
    if (!page || !hero || !flyer) return;

    const from = flight.from;
    const smooth = flight.smooth;
    const reduce = prefersReduced();
    const dest = boxAtRest(page, hero);
    let flyDone = !from;
    let scrollDone = page.scrollTop <= 1;
    let revealed = false;
    let scrollTimer = 0;
    let scrollRaf = 0;
    let anim: Animation | null = null;

    const reveal = () => {
      if (revealed || !flyDone || !scrollDone) return;
      revealed = true;
      setImageIn(true);
      flyer.style.visibility = "hidden";
    };

    const watchScrollTop = () => {
      if (page.scrollTop <= 1) {
        scrollRaf = 0;
        scrollDone = true;
        reveal();
        return;
      }
      scrollRaf = window.requestAnimationFrame(watchScrollTop);
    };

    if (page.scrollTop > 1) {
      page.scrollTo({ top: 0, behavior: smooth && !reduce ? "smooth" : "auto" });
      scrollDone = page.scrollTop <= 1;
      if (!scrollDone) {
        scrollRaf = window.requestAnimationFrame(watchScrollTop);
        scrollTimer = window.setTimeout(() => {
          if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
          scrollRaf = 0;
          scrollDone = true;
          reveal();
        }, 1200);
      }
    }

    if (from && dest.width > 1 && dest.height > 1) {
      flyer.style.width = `${dest.width}px`;
      flyer.style.height = `${dest.height}px`;
      flyer.style.visibility = "visible";
      const sx = from.width / dest.width;
      const sy = from.height / dest.height;
      anim = flyer.animate(
        [
          { transform: `translate(${from.left}px, ${from.top}px) scale(${sx}, ${sy})` },
          { transform: `translate(${dest.left}px, ${dest.top}px) scale(1, 1)` },
        ],
        {
          duration: reduce ? 0 : 300,
          easing: "cubic-bezier(.25,.75,.25,1)",
          fill: "both",
        },
      );
      anim.onfinish = () => {
        flyDone = true;
        reveal();
      };
    } else {
      flyDone = true;
      reveal();
    }

    return () => {
      revealed = true;
      anim?.cancel();
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      window.clearTimeout(scrollTimer);
      flyer.style.visibility = "hidden";
    };
  }, [flight, printIndex]);

  const openPrint = useCallback(
    (index: number, from: HTMLElement | null, smooth: boolean) => {
      rememberReturnView();
      lastPrintRef.current = index;
      setImageIn(false);
      setDetailsOn(false);
      setPrintIndex(index);
      setSearchOpen(false);
      viewRef.current = "page";
      setView("page");
      setFlight((current) => ({
        nonce: (current?.nonce ?? 0) + 1,
        from: from ? from.getBoundingClientRect() : null,
        smooth,
      }));
    },
    [rememberReturnView],
  );

  const goGallery = () => {
    setSearchOpen(false);
    setQuery("");
    if (viewRef.current === "room") return;
    viewRef.current = "room";
    setView("room");
    apiRef.current?.returnToPrint(lastPrintRef.current);
  };

  const goList = () => {
    viewRef.current = "list";
    setView("list");
  };

  const openSearch = () => {
    setSearchOpen(true);
    goList();
  };

  const addToBag = () => {
    if (inBag) {
      setDrawerOpen(true);
      return;
    }
    const id = artwork.id;
    setBag((lines) => {
      if (lines.some((line) => line.id === id)) return lines;
      return [...lines, { id, artworkIndex: printIndex, fresh: true }];
    });
    setDrawerOpen(true);
  };

  const walkHint = hintFocus
    ? "CLIQUE NA OBRA · ESC PARA VOLTAR"
    : "ARRASTE PARA PERCORRER · CLIQUE NA OBRA";

  const listItems = view === "list" && (searchOpen || query) ? filtered : ARTWORKS.map((item, index) => ({ item, index }));

  return (
    <>
      <header className={view === "room" ? "nav" : "nav is-solid"}>
        <Link href="/" className="logo">
          RAW
        </Link>
        <div className="nav-links">
          <Link href="/">Início</Link>
          <Link href="/galeria">A Galeria</Link>
          <button type="button" className="is-active" onClick={goGallery}>
            Acervo
          </button>
          <Link href="/eventos">Eventos</Link>
          <Link href="/contato">Contato</Link>
        </div>
        <div className="nav-right">
          <button
            type="button"
            className="search"
            aria-label="Buscar obra"
            onClick={openSearch}
          >
            <span className="search-label">Buscar obra…</span>
            <Glyph className="mag">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l5 5" />
            </Glyph>
            <kbd>⌘K</kbd>
          </button>
          <button type="button" className="currency" tabIndex={-1}>
            BRL
            <svg className="chevron" viewBox="0 0 8 8" aria-hidden="true">
              <path d="M1 2.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
          <button
            type="button"
            className="icon-btn bag"
            aria-label={count ? `Sacola, ${count} itens` : "Sacola"}
            onClick={() => setDrawerOpen(true)}
          >
            <Glyph>
              <path d="M6.5 8h11l-.8 11.2a1 1 0 0 1-1 .8H8.3a1 1 0 0 1-1-.8L6.5 8z" />
              <path d="M9 8V6.8A3 3 0 0 1 12 3.8 3 3 0 0 1 15 6.8V8" />
            </Glyph>
            <span className={count ? "bag-badge is-on" : "bag-badge"}>{count}</span>
          </button>
          <MobileMenu
            tone="light"
            onAcervoNavigate={(event) => {
              event.preventDefault();
              goGallery();
            }}
          />
        </div>
      </header>

      <main id="gallery" ref={galleryRef}>
        <div id="veil" ref={veilRef} />
      </main>

      <div className={view === "room" ? "gui" : "gui is-dim"}>
        <div className="gui-scrim" aria-hidden />
        <div className="arrows">
          <button type="button" aria-label="Obra anterior" onClick={() => apiRef.current?.step(-1)}>
            <Glyph>
              <path d="M15 5L8 12l7 7" />
              <path d="M8 12h11" />
            </Glyph>
          </button>
          <button type="button" aria-label="Próxima obra" onClick={() => apiRef.current?.step(1)}>
            <Glyph>
              <path d="M9 5l7 7-7 7" />
              <path d="M16 12H5" />
            </Glyph>
          </button>
        </div>
        <div className="caption">
          <h1 className="headline">
            <span className="mask">
              <span className="line" data-reveal="line">
                <span className="word">ACERVO</span>
                <span className="word">RAW</span>
              </span>
            </span>
          </h1>
        </div>
        <div className="hud-right">
          <div className={hintQuiet ? "hint is-quiet" : "hint"}>
            <span className="mask">
              <span className="line" data-reveal="line">
                {walkHint}
              </span>
            </span>
          </div>
          <div className="toggle">
            <button
              type="button"
              className={view === "room" || view === "page" ? "is-on" : ""}
              onClick={goGallery}
            >
              GALERIA
            </button>
            <button type="button" className={view === "list" ? "is-on" : ""} onClick={goList}>
              LISTA
            </button>
          </div>
        </div>
        <button type="button" className="enter group" onClick={goList}>
          <span className="mask">
            <span className="line" data-reveal="line">
              VER TODAS AS OBRAS{" "}
              <span className="enter-arrow">→</span>
            </span>
          </span>
        </button>
      </div>

      <div ref={pillRef} className="pill">
        VER A OBRA
      </div>

      <section
        id="page"
        ref={pageRef}
        className={view === "page" ? "is-open" : undefined}
        inert={view === "page" ? undefined : true}
        aria-label="Obra"
      >
        <div className="page-wrap">
          <button
            type="button"
            className="page-back group"
            onClick={goBackFromDetail}
            aria-label="Voltar"
          >
            <svg
              className="page-back-icon transition-transform duration-200 group-hover:-translate-x-1"
              viewBox="0 0 16 16"
              width="15"
              height="15"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 3.5L5.5 8l4.5 4.5" />
              <path d="M5.5 8H13" />
            </svg>
            <span>Voltar</span>
          </button>
          <div className="page-grid">
            <div className="page-left">
              <div className="page-sticky">
                <div
                  className="hero"
                  ref={heroRef}
                  style={
                    {
                      ["--art-ratio"]: String(artwork.aspectRatio),
                      aspectRatio: String(artwork.aspectRatio),
                    } as CSSProperties
                  }
                >
                  <ArtworkVisual
                    artwork={artwork}
                    className={imageIn ? "hero-img is-in" : "hero-img"}
                  />
                </div>
                <div className={detailsOn ? "meta reveal is-on" : "meta reveal"}>
                  <span>PEÇA ÚNICA · 1/1</span>
                  <span>ACERVO RAW · MARINGÁ</span>
                </div>
              </div>
            </div>
            <div className={detailsOn ? "page-copy reveal is-on" : "page-copy reveal"}>
              <h2 className="page-title">{artwork.title}</h2>
              <p className="page-artist">{artwork.artist}</p>
              <p className="page-desc">{artwork.description}</p>
              <p className="page-price">{formatBRL(artwork.price)}</p>
              <p className="page-tax">
                {`em até ${artwork.installments} sem juros · 5% de desconto à vista (${formatBRL(cashDiscountPrice(artwork.price))})`}
              </p>
              <div className="opts">
                <div>
                  <div className="opt-label">
                    <span className="opt-k">TÉCNICA</span>
                  </div>
                  <div className="chips">
                    <span className="chip is-on">{artwork.technique}</span>
                  </div>
                </div>
                <div>
                  <div className="opt-label">
                    <span className="opt-k">FORMATO</span>
                  </div>
                  <div className="chips">
                    <span className="chip is-on">{artwork.dimensions}</span>
                  </div>
                </div>
                <div>
                  <div className="opt-label">
                    <span className="opt-k">EDIÇÃO</span>
                  </div>
                  <div className="chips">
                    <span className="chip is-on">Obra original · Peça única (1/1)</span>
                  </div>
                </div>
                {artwork.finishNote ? (
                  <div>
                    <div className="opt-label">
                      <span className="opt-k">ACABAMENTO</span>
                    </div>
                    <div className="chips">
                      <span className="chip is-on">{artwork.finishNote}</span>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="buy">
                <button type="button" className="add" onClick={addToBag}>
                  {inBag ? "VER NA SACOLA" : "ADICIONAR À SACOLA"}
                </button>
              </div>
              <div className="accordion">
                {ACCORDION.map((row) => (
                  <AccordionRow key={row.title} title={row.title} body={row.body} />
                ))}
              </div>
            </div>
          </div>
          <div className={detailsOn ? "band reveal is-on" : "band reveal"}>
            <h2>CONTINUE EXPLORANDO</h2>
            <div className="band-row">
              {collection.map((index) => {
                const item = ARTWORKS[index];
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="pcard"
                    onClick={(event) => {
                      const image = event.currentTarget.querySelector(".card-img");
                      if (image instanceof HTMLElement) openPrint(index, image, true);
                    }}
                  >
                    <ArtworkVisual artwork={item} className="card-img" />
                    <div className="card-title">{item.title}</div>
                    <div className="card-artist">{item.artist}</div>
                    <div className="card-price">{formatBRL(item.price)}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section
        id="list"
        className={view === "list" ? "is-open" : undefined}
        inert={view === "list" ? undefined : true}
        aria-label="Todas as obras"
      >
        <button
          type="button"
          className="page-back list-back group"
          onClick={goGallery}
          aria-label="Voltar"
        >
          <svg
            className="page-back-icon transition-transform duration-200 group-hover:-translate-x-1"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 3.5L5.5 8l4.5 4.5" />
            <path d="M5.5 8H13" />
          </svg>
          <span>Voltar</span>
        </button>
        <h2 className="list-title">ACERVO RAW — TODAS AS OBRAS</h2>
        {(searchOpen || query) && (
          <div className="list-search">
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por título, artista ou técnica…"
              aria-label="Buscar obra"
            />
            <button
              type="button"
              className="list-search-close"
              aria-label="Fechar busca"
              onClick={() => {
                setQuery("");
                setSearchOpen(false);
              }}
            >
              ×
            </button>
          </div>
        )}
        <div className="list-grid">
          {listItems.map(({ item, index }) => (
            <button
              key={item.id}
              type="button"
              className="lcard"
              onClick={(event) => {
                const image = event.currentTarget.querySelector(".card-img");
                if (image instanceof HTMLElement) openPrint(index, image, false);
              }}
            >
              <ArtworkVisual artwork={item} className="card-img" />
              <div className="card-title">{item.title}</div>
              <div className="card-artist">{item.artist}</div>
              <div className="card-dims">{item.dimensions}</div>
              <div className="card-price">{formatBRL(item.price)}</div>
            </button>
          ))}
        </div>
      </section>

      <aside
        className={drawerOpen ? "drawer is-open" : "drawer"}
        inert={drawerOpen ? undefined : true}
        aria-label="Sua sacola"
      >
        <div className="drawer-head">
          <h2>SUA SACOLA</h2>
          <button
            type="button"
            className="drawer-x"
            aria-label="Fechar sacola"
            onClick={() => setDrawerOpen(false)}
          >
            ×
          </button>
        </div>
        <div className="bag-items">
          {bag.length === 0 ? (
            <p className="bag-empty">SUA SACOLA ESTÁ VAZIA</p>
          ) : (
            bag.map((line) => {
              const item = ARTWORKS[line.artworkIndex];
              return (
                <div key={line.id} className={line.fresh ? "bag-line is-fresh" : "bag-line"}>
                  <ArtworkVisual artwork={item} className="bag-thumb" />
                  <div>
                    <p className="bag-name">{item.title}</p>
                    <p className="bag-artist">{item.artist}</p>
                    <p className="bag-size">{item.dimensions}</p>
                    <p className="bag-price">{formatBRL(item.price)}</p>
                    <div className="bag-actions">
                      <button
                        type="button"
                        className="trash"
                        aria-label="Remover da sacola"
                        onClick={() =>
                          setBag((lines) => lines.filter((entry) => entry.id !== line.id))
                        }
                      >
                        <Glyph>
                          <path d="M4.5 7h15" />
                          <path d="M9 7V5h6v2" />
                          <path d="M7.5 7l.8 12h7.4l.8-12" />
                        </Glyph>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="bag-foot">
          <div className="sub">
            <span>Subtotal</span>
            <span>{formatBRL(subtotal)}</span>
          </div>
          <p className="bag-cash">
            À vista com 5% de desconto: {formatBRL(cashDiscountPrice(subtotal))}
          </p>
          <button
            type="button"
            className="checkout"
            onClick={(e) => {
              // TODO: connect checkout flow later
              e.preventDefault();
            }}
          >
            FINALIZAR COMPRA →
          </button>
        </div>
      </aside>

      <div ref={flyerRef} className="flyer" aria-hidden="true">
        <ArtworkVisual artwork={artwork} className="flyer-art" />
      </div>
    </>
  );
}