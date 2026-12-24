"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import * as THREE from "three";

const DEFAULTS = {
  background: "#F4F3EF",
  lineColor: "#C8C4BA",
  lineOpacity: 50,
  grid: 4,
  /** Cross-section scale — 10 ≈ legacy 2×1.8 tunnel */
  tunnelSize: 10,
  speed: 100,
  boost: 100,
  fade: 100,
  label: true,
  labelText: "Segure para acelerar",
  labelFill: "#FFFFFF",
  labelColor: "#161513",
  labelFont: {
    fontFamily: "Inter Tight, sans-serif",
    fontSize: 14,
    fontWeight: 500,
  } as CSSProperties,
};

const BASE_TUNNEL_WIDTH = 2;
const BASE_TUNNEL_HEIGHT = 1.8;
const SEGMENT_DEPTH = 1;
const NUM_SEGMENTS = 15;
const LINE_RADIUS = 0.003;
const SCROLL_TO_Z = 0.05;
const CAMERA_CHASE = 0.1;
const FADE_IN = 1;

const FOG_FAR = NUM_SEGMENTS * SEGMENT_DEPTH * 0.95;

export interface GalleryTunnelImage {
  src: string;
  alt?: string;
}

export interface GalleryTunnelProps {
  images: Array<string | GalleryTunnelImage>;
  background: string;
  lineColor: string;
  lineOpacity: number;
  grid: number;
  tunnelSize: number;
  speed: number;
  boost: number;
  fade: number;
  label: boolean;
  labelText: string;
  labelFill: string;
  labelColor: string;
  labelFont: CSSProperties;
  style?: CSSProperties;
}

const srcOf = (image: string | GalleryTunnelImage): string =>
  typeof image === "string" ? image : (image?.src ?? "");

export default function GalleryTunnel(props: Partial<GalleryTunnelProps>) {
  const {
    images,
    background = DEFAULTS.background,
    lineColor = DEFAULTS.lineColor,
    lineOpacity = DEFAULTS.lineOpacity,
    grid = DEFAULTS.grid,
    tunnelSize = DEFAULTS.tunnelSize,
    speed = DEFAULTS.speed,
    boost = DEFAULTS.boost,
    fade = DEFAULTS.fade,
    label = DEFAULTS.label,
    labelText = DEFAULTS.labelText,
    labelFill = DEFAULTS.labelFill,
    labelColor = DEFAULTS.labelColor,
    labelFont = DEFAULTS.labelFont,
    style,
  } = props;

  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const urls = useMemo(() => {
    return (images ?? []).map(srcOf).filter(Boolean);
  }, [images]);

  const cfgRef = useRef<{ speed: number; boost: number }>({
    speed: Math.max(0, speed) / 100,
    boost: Math.max(0, boost) / 10,
  });

  useEffect(() => {
    cfgRef.current = {
      speed: Math.max(0, speed) / 100,
      boost: Math.max(0, boost) / 10,
    };
  }, [speed, boost]);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;

    const sizeScale = Math.max(1, tunnelSize) / 10;
    const tunnelWidth = BASE_TUNNEL_WIDTH * sizeScale;
    const tunnelHeight = BASE_TUNNEL_HEIGHT * sizeScale;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(background);

    // Larger tunnels put nearer slabs on-screen — compress fogFar so the
    // center wash stays clean on big viewports.
    const fadeT = Math.min(100, Math.max(0, fade)) / 100;
    const fogFar = Math.max(
      2.5,
      FOG_FAR * (1.2 - 0.65 * Math.min(sizeScale, 1.25)),
    );
    const fogNear = Math.min(fogFar * (1 - fadeT), fogFar - 0.01);
    scene.fog = new THREE.Fog(new THREE.Color(background), fogNear, fogFar);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 1000);
    camera.position.set(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const lineMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(lineColor),
      transparent: true,
      opacity: Math.min(100, Math.max(0, lineOpacity)) / 100,
    });

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const fading: THREE.MeshBasicMaterial[] = [];

    let imageIndex = 0;
    let populateIndex = 0;
    let scrollPos = 0;
    let raf = 0;
    let last = 0;
    let pressed = false;
    let alive = true;

    const hw = tunnelWidth / 2;
    const hh = tunnelHeight / 2;

    const cols = Math.max(1, Math.round(grid));
    const rows = Math.max(1, Math.round(grid));
    const colW = tunnelWidth / cols;
    const rowH = tunnelHeight / rows;

    const geoFloor = new THREE.PlaneGeometry(colW, SEGMENT_DEPTH);
    const geoWall = new THREE.PlaneGeometry(SEGMENT_DEPTH, rowH);

    const geoTubeZ = new THREE.TubeGeometry(
      new THREE.LineCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -SEGMENT_DEPTH),
      ),
      1,
      LINE_RADIUS,
      8,
    );
    const geoTubeX = new THREE.TubeGeometry(
      new THREE.LineCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(tunnelWidth, 0, 0),
      ),
      1,
      LINE_RADIUS,
      8,
    );
    const geoTubeY = new THREE.TubeGeometry(
      new THREE.LineCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, tunnelHeight, 0),
      ),
      1,
      LINE_RADIUS,
      8,
    );

    const imageMats = urls.map(
      () =>
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        }),
    );

    let texturesLoaded = false;
    let inView = false;
    let startLoopRef: () => void = () => {};

    const loadTextures = () => {
      if (texturesLoaded || !alive) return;
      texturesLoaded = true;
      urls.forEach((url, index) => {
        const mat = imageMats[index];
        if (!mat) return;
        loader.load(
          url,
          (tex) => {
            if (!alive) {
              tex.dispose();
              return;
            }
            tex.minFilter = THREE.LinearFilter;
            tex.generateMipmaps = false;
            tex.colorSpace = THREE.SRGBColorSpace;
            mat.map = tex;
            mat.needsUpdate = true;
            fading.push(mat);
            if (inView) startLoopRef();
          },
          undefined,
          () => {
            // A dead URL should cost a blank slab, not a broken tunnel.
          },
        );
      });
    };

    const placeholderMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const tube = (geo: THREE.BufferGeometry, x: number, y: number, z = 0) => {
      const m = new THREE.Mesh(geo, lineMaterial);
      m.position.set(x, y, z);
      return m;
    };

    const SLOTS: Array<{
      geo: THREE.BufferGeometry;
      pos: THREE.Vector3;
      rot: THREE.Euler;
    }> = [];
    {
      const z = -SEGMENT_DEPTH / 2;
      for (let i = 0; i < cols; i++) {
        const x = -hw + i * colW + colW / 2;
        SLOTS.push({
          geo: geoFloor,
          pos: new THREE.Vector3(x, -hh, z),
          rot: new THREE.Euler(-Math.PI / 2, 0, 0),
        });
        SLOTS.push({
          geo: geoFloor,
          pos: new THREE.Vector3(x, hh, z),
          rot: new THREE.Euler(Math.PI / 2, 0, 0),
        });
      }
      for (let i = 0; i < rows; i++) {
        const y = -hh + i * rowH + rowH / 2;
        SLOTS.push({
          geo: geoWall,
          pos: new THREE.Vector3(-hw, y, z),
          rot: new THREE.Euler(0, Math.PI / 2, 0),
        });
        SLOTS.push({
          geo: geoWall,
          pos: new THREE.Vector3(hw, y, z),
          rot: new THREE.Euler(0, -Math.PI / 2, 0),
        });
      }
    }

    /**
     * Slot layout per segment (grid = N):
     *   floor col i  → index 2*i
     *   ceiling col i → index 2*i+1
     *   left row i   → index 2*N + 2*i
     *   right row i  → index 2*N + 2*i+1
     * Adjacency = orthogonal neighbors on the same wall (no diagonal).
     */
    const slotAdjacency: number[][] = Array.from(
      { length: 2 * cols + 2 * rows },
      () => [] as number[],
    );
    for (let i = 0; i < cols; i++) {
      const floor = 2 * i;
      const ceiling = 2 * i + 1;
      if (i > 0) {
        slotAdjacency[floor].push(2 * (i - 1));
        slotAdjacency[ceiling].push(2 * (i - 1) + 1);
      }
      if (i < cols - 1) {
        slotAdjacency[floor].push(2 * (i + 1));
        slotAdjacency[ceiling].push(2 * (i + 1) + 1);
      }
    }
    const wallBase = 2 * cols;
    for (let i = 0; i < rows; i++) {
      const left = wallBase + 2 * i;
      const right = wallBase + 2 * i + 1;
      if (i > 0) {
        slotAdjacency[left].push(wallBase + 2 * (i - 1));
        slotAdjacency[right].push(wallBase + 2 * (i - 1) + 1);
      }
      if (i < rows - 1) {
        slotAdjacency[left].push(wallBase + 2 * (i + 1));
        slotAdjacency[right].push(wallBase + 2 * (i + 1) + 1);
      }
    }

    function populate(group: THREE.Group) {
      const takesSlabs = populateIndex % 2 === 0;
      populateIndex++;
      const slabs = group.userData.slabs as THREE.Mesh[];

      for (const slab of slabs) {
        slab.visible = false;
      }

      if (!takesSlabs || imageMats.length === 0) return;

      // Shuffle so placement varies while still enforcing neighbor gaps
      const order = slabs.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
      }

      const occupied = new Set<number>();
      for (const idx of order) {
        const neighbors = slotAdjacency[idx];
        if (neighbors.some((n) => occupied.has(n))) continue;

        occupied.add(idx);
        const slab = slabs[idx];
        slab.visible = true;
        slab.material = imageMats[(3 * imageIndex) % imageMats.length];
        imageIndex++;
      }
    }

    function createSegment(z: number) {
      const group = new THREE.Group();
      group.position.z = z;

      for (let i = 0; i <= cols; i++) {
        const x = -hw + i * colW;
        group.add(tube(geoTubeZ, x, -hh));
        group.add(tube(geoTubeZ, x, hh));
      }
      for (let i = 1; i < rows; i++) {
        const y = -hh + i * rowH;
        group.add(tube(geoTubeZ, -hw, y));
        group.add(tube(geoTubeZ, hw, y));
      }
      group.add(tube(geoTubeX, -hw, -hh));
      group.add(tube(geoTubeX, -hw, hh));
      group.add(tube(geoTubeY, -hw, -hh));
      group.add(tube(geoTubeY, hw, -hh));

      const slabs: THREE.Mesh[] = SLOTS.map((slot) => {
        const m = new THREE.Mesh(slot.geo, placeholderMat);
        m.position.copy(slot.pos);
        m.rotation.copy(slot.rot);
        m.visible = false;
        group.add(m);
        return m;
      });
      group.userData.slabs = slabs;

      populate(group);
      return group;
    }

    const segments: THREE.Group[] = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const g = createSegment(-i * SEGMENT_DEPTH);
      scene.add(g);
      segments.push(g);
    }

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reducedMq.matches;

    const renderStatic = () => {
      if (!alive) return;
      renderer.render(scene, camera);
    };

    const resize = () => {
      const w = Math.max(1, frame.clientWidth);
      const h = Math.max(1, frame.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderStatic();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(frame);
    resize();

    const animate = (now: number) => {
      if (!alive || !inView) {
        raf = 0;
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;

      if (!reduceMotion) {
        const cfg = cfgRef.current;
        // boost: 0 disables click-boost — keep cruising at speed
        scrollPos += pressed && cfg.boost > 0 ? cfg.boost : cfg.speed;

        const want = -SCROLL_TO_Z * scrollPos;
        camera.position.z += CAMERA_CHASE * (want - camera.position.z);

        const span = NUM_SEGMENTS * SEGMENT_DEPTH;
        const z = camera.position.z;
        for (const seg of segments) {
          if (seg.position.z > z + SEGMENT_DEPTH) {
            let min = 0;
            for (const s of segments) min = Math.min(min, s.position.z);
            seg.position.z = min - SEGMENT_DEPTH;
            populate(seg);
          } else if (seg.position.z < z - span - SEGMENT_DEPTH) {
            let max = -999999;
            for (const s of segments) max = Math.max(max, s.position.z);
            seg.position.z = max + SEGMENT_DEPTH;
            populate(seg);
          }
        }
      }

      for (let i = fading.length - 1; i >= 0; i--) {
        const m = fading[i];
        m.opacity = reduceMotion ? 1 : Math.min(1, m.opacity + dt / FADE_IN);
        if (m.opacity >= 1) fading.splice(i, 1);
      }

      renderer.render(scene, camera);

      if (inView && (!reduceMotion || fading.length > 0)) {
        raf = requestAnimationFrame(animate);
      } else {
        raf = 0;
      }
    };

    const startLoop = () => {
      if (!alive || !inView || raf) return;
      if (reduceMotion && fading.length === 0) {
        renderStatic();
        return;
      }
      last = 0;
      raf = requestAnimationFrame(animate);
    };
    startLoopRef = startLoop;

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        inView = visible;
        if (visible) {
          loadTextures();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(frame);

    const onReducedChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches;
      if (reduceMotion) {
        stopLoop();
        for (let i = fading.length - 1; i >= 0; i--) {
          fading[i].opacity = 1;
          fading.splice(i, 1);
        }
        renderStatic();
      } else if (inView && !raf && alive) {
        startLoop();
      }
    };
    reducedMq.addEventListener("change", onReducedChange);

    const onMove = (e: PointerEvent) => {
      const el = cursorRef.current;
      if (!el) return;
      const rect = frame.getBoundingClientRect();
      const sx = rect.width > 0 ? frame.clientWidth / rect.width : 1;
      const sy = rect.height > 0 ? frame.clientHeight / rect.height : 1;
      el.style.left = `${(e.clientX - rect.left) * sx}px`;
      el.style.top = `${(e.clientY - rect.top) * sy}px`;
    };
    const onEnter = () => {
      const el = cursorRef.current;
      if (el) el.style.opacity = "1";
    };
    const onLeave = () => {
      pressed = false;
      const el = cursorRef.current;
      if (el) {
        el.style.opacity = "0";
        el.style.transform = "translate(0%, -100%) scale(1)";
      }
    };
    const onDown = () => {
      pressed = true;
      const el = cursorRef.current;
      if (el) el.style.transform = "translate(0%, -100%) scale(0.85)";
    };
    const onUp = () => {
      pressed = false;
      const el = cursorRef.current;
      if (el) el.style.transform = "translate(0%, -100%) scale(1)";
    };

    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerenter", onEnter);
    frame.addEventListener("pointerleave", onLeave);
    frame.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      alive = false;
      stopLoop();
      io.disconnect();
      ro.disconnect();
      reducedMq.removeEventListener("change", onReducedChange);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerenter", onEnter);
      frame.removeEventListener("pointerleave", onLeave);
      frame.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);

      geoFloor.dispose();
      geoWall.dispose();
      geoTubeZ.dispose();
      geoTubeX.dispose();
      geoTubeY.dispose();
      placeholderMat.dispose();
      for (const m of imageMats) {
        m.map?.dispose();
        m.dispose();
      }
      lineMaterial.dispose();
      renderer.dispose();
    };
  }, [urls, background, lineColor, lineOpacity, grid, tunnelSize, fade]);

  return (
    <div
      ref={frameRef}
      style={{
        ...style,
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        cursor: label ? "none" : "default",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%" }}
      />
      {label && (
        <div
          ref={cursorRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transform: "translate(0%, -100%) scale(1)",
            pointerEvents: "none",
            opacity: 0,
            background: labelFill,
            borderRadius: 9999,
            padding: "10px 20px",
            transition: "transform 0.1s ease, opacity 0.2s ease",
            whiteSpace: "nowrap",
            userSelect: "none",
            ...labelFont,
            color: labelColor,
          }}
        >
          {labelText}
        </div>
      )}
    </div>
  );
}
