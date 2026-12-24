import * as THREE from 'three';

export interface PortalDoorConfig {
  id: string;
  indexLabel: string;
  title: string;
  route: string;
  xOffset: number;
}

export interface PortalDoorInstance {
  config: PortalDoorConfig;
  group: THREE.Group;
  pivot: THREE.Group;
  hitMesh: THREE.Mesh;
  glowMat: THREE.MeshBasicMaterial;
  currentAngle: number;
  targetAngle: number;
  currentGlow: number;
  targetGlow: number;
}

interface WoodTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth, straight-grained warm honey/caramel Tauari solid wood PBR maps
function createTauariWoodMaps(
  seed: number,
  options: {
    horizontal?: boolean;
    toneShift?: number;
  } = {}
): WoodTextureSet {
  const { horizontal = false, toneShift = 0 } = options;
  const width = 512;
  const height = 512;
  const rng = createRng(seed);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const colorCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d')!;

  const colorImg = colorCtx.createImageData(width, height);
  const bumpImg = bumpCtx.createImageData(width, height);
  const roughImg = roughCtx.createImageData(width, height);

  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  const p4 = rng() * Math.PI * 2;

  // Precompute smooth 1D linear grain profile across board width (authentic straight Tauari fibers)
  const grainAcross = new Float32Array(512);
  for (let i = 0; i < 512; i++) {
    const u = i / 512;
    const broadBand =
      Math.sin(u * Math.PI * 4 + p1) * 0.35 +
      Math.sin(u * Math.PI * 11 + p2) * 0.25;
    const fineStreaks =
      Math.sin(u * Math.PI * 38 + p3) * 0.22 +
      Math.sin(u * Math.PI * 92 + p4) * 0.14;
    grainAcross[i] = broadBand + fineStreaks;
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // u = across grain, v = along grain length
      const uRaw = horizontal ? y / height : x / width;
      const v = horizontal ? x / width : y / height;

      // Very gentle, realistic natural fiber drift (almost straight — zero artificial wavy stripes)
      const drift =
        Math.sin(v * Math.PI * 2 + p1) * 0.008 +
        Math.sin(v * Math.PI * 5 + uRaw * 3.0 + p2) * 0.003;
      const uSample = ((uRaw + drift) % 1 + 1) % 1;
      const uIdx = Math.min(511, Math.floor(uSample * 512));

      const baseGrain = grainAcross[uIdx];

      // Subtle micro-fibers running strictly along v
      const hash =
        Math.sin((Math.floor(uSample * 380) + p3) * 12.9898 + Math.floor(v * 64) * 78.233) *
        43758.5453;
      const micro = hash - Math.floor(hash);
      const finePore = micro > 0.91 ? (micro - 0.91) * 3.6 : 0;

      // Gentle longitudinal sheen variation along the wood board
      const longitudinalSoft = Math.sin(v * Math.PI * 3 + p4) * 4.0;

      // Bright warm golden-honey Tauari (base ~204 / 136 / 68) — luminous under gallery light
      const delta = baseGrain * 15.0 + toneShift + longitudinalSoft;
      const r = 204 + delta - finePore * 22;
      const g = 136 + delta * 0.72 - finePore * 16;
      const b = 68 + delta * 0.42 - finePore * 10;

      const heightVal = 136 + baseGrain * 24 - finePore * 68;
      const roughVal = 118 - baseGrain * 14 + finePore * 60;

      const idx = (y * width + x) * 4;
      colorImg.data[idx] = Math.max(70, Math.min(242, r));
      colorImg.data[idx + 1] = Math.max(40, Math.min(205, g));
      colorImg.data[idx + 2] = Math.max(18, Math.min(150, b));
      colorImg.data[idx + 3] = 255;

      const hClamped = Math.max(0, Math.min(255, heightVal));
      bumpImg.data[idx] = hClamped;
      bumpImg.data[idx + 1] = hClamped;
      bumpImg.data[idx + 2] = hClamped;
      bumpImg.data[idx + 3] = 255;

      const rClamped = Math.max(65, Math.min(235, roughVal));
      roughImg.data[idx] = rClamped;
      roughImg.data[idx + 1] = rClamped;
      roughImg.data[idx + 2] = rClamped;
      roughImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = 4;

  return { map, bumpMap, roughnessMap };
}

/** Fine vertical brushed-inox roughness (horizontal micro-streak variation). */
function createBrushedSteelRoughnessMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rng = createRng(771);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Vertical brush grain: fine parallel streaks running along Y
      const streak =
        Math.sin(x * 0.92 + rng() * 0.02) * 18 +
        Math.sin(x * 2.7) * 10 +
        Math.sin(x * 7.1 + y * 0.015) * 6;
      const micro = (rng() - 0.5) * 14;
      const v = Math.max(72, Math.min(210, 138 + streak + micro));
      const i = (y * size + x) * 4;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createRadiantInteriorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 440, 40, 256, 512, 620);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.48, '#FFFDF8');
  grad.addColorStop(0.84, '#FAF1E1');
  grad.addColorStop(1, '#EFE2CA');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorSpillTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const grad = ctx.createRadialGradient(256, 20, 20, 256, 120, 440);
  grad.addColorStop(0, 'rgba(255, 249, 236, 0.62)');
  grad.addColorStop(0.4, 'rgba(255, 245, 224, 0.28)');
  grad.addColorStop(0.75, 'rgba(255, 241, 214, 0.06)');
  grad.addColorStop(1, 'rgba(255, 241, 214, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(110, 0);
  ctx.lineTo(402, 0);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft conical warm gallery wall-wash from overhead spotting. */
function createWallWashTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 1024);

  // Soft radial/conical wash — brightest near top center, fading downward & outward
  const cone = ctx.createRadialGradient(256, 80, 8, 256, 300, 420);
  cone.addColorStop(0, 'rgba(255, 244, 220, 0.95)');
  cone.addColorStop(0.28, 'rgba(255, 236, 200, 0.55)');
  cone.addColorStop(0.58, 'rgba(255, 228, 180, 0.18)');
  cone.addColorStop(1, 'rgba(255, 220, 170, 0)');

  ctx.fillStyle = cone;
  // Start the cone slightly below y=0 so the top edge can feather to transparent
  // instead of cutting off as a hard horizontal line at the canvas top.
  ctx.beginPath();
  ctx.moveTo(190, 36);
  ctx.lineTo(322, 36);
  ctx.lineTo(490, 1024);
  ctx.lineTo(22, 1024);
  ctx.closePath();
  ctx.fill();

  // Vertical falloff: feather TOP to fully transparent, then taper down the cone.
  const fall = ctx.createLinearGradient(0, 0, 0, 1024);
  fall.addColorStop(0, 'rgba(255, 248, 236, 0)');
  fall.addColorStop(0.06, 'rgba(255, 248, 236, 0)');
  fall.addColorStop(0.14, 'rgba(255, 255, 255, 1)');
  fall.addColorStop(0.45, 'rgba(255, 255, 255, 0.55)');
  fall.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fall;
  ctx.fillRect(0, 0, 512, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Soft tight floor contact shadow under door/casing footprint. */
function createFloorContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  const grad = ctx.createRadialGradient(256, 28, 4, 256, 40, 220);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(0.35, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.05)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft warm Tauari reflection fade on polished concrete. */
function createFloorReflectionTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(196, 132, 72, 0.55)');
  grad.addColorStop(0.22, 'rgba(186, 120, 62, 0.28)');
  grad.addColorStop(0.55, 'rgba(170, 108, 54, 0.08)');
  grad.addColorStop(1, 'rgba(160, 100, 48, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(80, 0, 352, 512);

  // Soft side falloff so the reflection doesn't look like a hard rectangle
  const side = ctx.createLinearGradient(0, 0, 512, 0);
  side.addColorStop(0, 'rgba(0, 0, 0, 0)');
  side.addColorStop(0.18, 'rgba(255, 255, 255, 1)');
  side.addColorStop(0.82, 'rgba(255, 255, 255, 1)');
  side.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDoorSignTexture(
  indexLabel: string,
  title: string,
  maxAnisotropy = 16
): THREE.CanvasTexture {
  const logicalW = 1024;
  const logicalH = 320;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#6B665F';
  ctx.font = '400 44px "Inter", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(indexLabel, logicalW / 2, 74);

  ctx.strokeStyle = 'rgba(176, 134, 84, 0.68)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(logicalW / 2 - 34, 118);
  ctx.lineTo(logicalW / 2 + 34, 118);
  ctx.stroke();

  ctx.fillStyle = '#181715';
  ctx.font = '400 84px "Cormorant Garamond", Georgia, serif';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillText(title, logicalW / 2, 208);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createGalleryPortalDoors(options: {
  backWallZ: number;
  floorY: number;
  doorWidth?: number;
  doorHeight?: number;
  spacing?: number;
  /** Studio RoomEnvironment PMREM — applied only to door materials, never scene.environment. */
  envMap?: THREE.Texture | null;
  /** Hall half-width for tabica negativa segments flanking the door span. */
  hallHalfW?: number;
  /** Maximum supported texture anisotropy from renderer capabilities. */
  maxAnisotropy?: number;
}): {
  container: THREE.Group;
  doors: PortalDoorInstance[];
  updateDoors: (dt: number) => void;
  dispose: () => void;
} {
  const {
    backWallZ,
    floorY,
    doorWidth = 2.1,
    doorHeight = 4.15,
    spacing = 3.05,
    envMap = null,
    hallHalfW = 11,
    maxAnisotropy = 16,
  } = options;

  const container = new THREE.Group();
  const doors: PortalDoorInstance[] = [];
  const floorSpillMats: THREE.MeshBasicMaterial[] = [];

  const configs: PortalDoorConfig[] = [
    { id: 'galeria', indexLabel: '01', title: 'A GALERIA', route: '/galeria', xOffset: -spacing },
    { id: 'acervo', indexLabel: '02', title: 'ACERVO', route: '/acervo', xOffset: 0 },
    { id: 'eventos', indexLabel: '03', title: 'EVENTOS', route: '/eventos', xOffset: spacing },
  ];

  // Shared Tauari wood textures (clean variety across vertical stiles, casing, and 7 horizontal slats)
  const casingVertTex = createTauariWoodMaps(101, { horizontal: false, toneShift: -8 });
  const casingHorizTex = createTauariWoodMaps(102, { horizontal: true, toneShift: -8 });
  const stileTexA = createTauariWoodMaps(201, { horizontal: false, toneShift: 2 });
  const stileTexB = createTauariWoodMaps(202, { horizontal: false, toneShift: -2 });

  const slatTextureVariants = [
    createTauariWoodMaps(301, { horizontal: true, toneShift: -5 }),
    createTauariWoodMaps(302, { horizontal: true, toneShift: 4 }),
    createTauariWoodMaps(303, { horizontal: true, toneShift: -1 }),
    createTauariWoodMaps(304, { horizontal: true, toneShift: 7 }),
  ];

  const makeWoodMat = (tex: WoodTextureSet) =>
    new THREE.MeshPhysicalMaterial({
      map: tex.map,
      bumpMap: tex.bumpMap,
      bumpScale: 0.005,
      roughnessMap: tex.roughnessMap,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.08,
      clearcoatRoughness: 0.58,
      envMap: envMap ?? undefined,
      envMapIntensity: envMap ? 0.32 : 0,
    });

  const casingVertMat = makeWoodMat(casingVertTex);
  const casingHorizMat = makeWoodMat(casingHorizTex);
  const stileMatLeft = makeWoodMat(stileTexA);
  const stileMatRight = makeWoodMat(stileTexB);
  const slatMats = slatTextureVariants.map(makeWoodMat);

  // Dark carved wood groove backing (gives crisp, realistic recessed V-groove lines between slats)
  const grooveDarkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2210,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Crisp perimeter shadow gap between wood frame and pivot leaf
  const gapShadowMat = new THREE.MeshStandardMaterial({
    color: 0x24160c,
    roughness: 0.92,
    metalness: 0.02,
  });

  // Crisp crevice seam where wood casing meets drywall (no wide halo)
  const creviceMat = new THREE.MeshBasicMaterial({
    color: 0x1a1410,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  const brushedRoughnessMap = createBrushedSteelRoughnessMap();

  // Brushed stainless steel (aço inox escovado) for tubular pull handle & square lock escutcheon
  const stainlessMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2f5f8,
    roughness: 0.22,
    metalness: 0.88,
    roughnessMap: brushedRoughnessMap,
    clearcoat: 0.18,
    clearcoatRoughness: 0.32,
    envMap: envMap ?? undefined,
    envMapIntensity: envMap ? 1.45 : 0,
  });

  const keyholeDarkMat = new THREE.MeshStandardMaterial({
    color: 0x222428,
    roughness: 0.6,
    metalness: 0.4,
  });

  const radiantInteriorTex = createRadiantInteriorTexture();
  const floorSpillTex = createFloorSpillTexture();
  const wallWashTex = createWallWashTexture();
  const floorContactTex = createFloorContactShadowTexture();
  const floorReflectTex = createFloorReflectionTexture();

  const wallWashMat = new THREE.MeshBasicMaterial({
    map: wallWashTex,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const floorContactMat = new THREE.MeshBasicMaterial({
    map: floorContactTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });

  const floorReflectMat = new THREE.MeshBasicMaterial({
    map: floorReflectTex,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
  });

  // Matte dark negative baseboard (tabica negativa)
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0x2a2724,
    roughness: 0.94,
    metalness: 0.0,
  });

  const casingWidth = 0.105;
  const casingDepth = 0.17;
  const leafDepth = 0.062;
  const perimeterGap = 0.014;
  const creviceW = 0.012;
  const outerW = doorWidth + casingWidth * 2;
  const outerH = doorHeight + casingWidth;

  configs.forEach((config, doorIdx) => {
    const group = new THREE.Group();
    group.position.set(config.xOffset, floorY, backWallZ + 0.02);

    // 1. Crisp crevice contact seams tucked behind wood casing (replaces wide floating AO halo)
    const leftCrevice = new THREE.Mesh(
      new THREE.PlaneGeometry(creviceW, outerH + creviceW * 0.5),
      creviceMat
    );
    leftCrevice.position.set(-outerW / 2 + creviceW * 0.35, outerH / 2, 0.0015);
    group.add(leftCrevice);

    const rightCrevice = new THREE.Mesh(
      new THREE.PlaneGeometry(creviceW, outerH + creviceW * 0.5),
      creviceMat
    );
    rightCrevice.position.set(outerW / 2 - creviceW * 0.35, outerH / 2, 0.0015);
    group.add(rightCrevice);

    const topCrevice = new THREE.Mesh(
      new THREE.PlaneGeometry(outerW + creviceW, creviceW),
      creviceMat
    );
    topCrevice.position.set(0, outerH - creviceW * 0.35, 0.0015);
    group.add(topCrevice);

    // 2. Radiant Warm Gallery Interior Glow Behind the Door
    const glowMat = new THREE.MeshBasicMaterial({
      map: radiantInteriorTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
    });
    const backGlowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(doorWidth - 0.02, doorHeight - 0.02),
      glowMat
    );
    backGlowPlane.position.set(0, doorHeight / 2, 0.008);
    group.add(backGlowPlane);

    // 3. Warm Floor Light Spill (activates softly when door swings open)
    const floorSpillMat = new THREE.MeshBasicMaterial({
      map: floorSpillTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    floorSpillMats.push(floorSpillMat);
    const floorSpillPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(doorWidth * 1.65, doorWidth * 1.45),
      floorSpillMat
    );
    floorSpillPlane.rotation.x = -Math.PI / 2;
    floorSpillPlane.position.set(0, 0.006, casingDepth + doorWidth * 0.72);
    group.add(floorSpillPlane);

    // Soft grounded floor contact shadow under casing + leaf
    const floorContact = new THREE.Mesh(
      new THREE.PlaneGeometry(outerW * 1.08, casingDepth + 0.28),
      floorContactMat
    );
    floorContact.rotation.x = -Math.PI / 2;
    floorContact.position.set(0, 0.003, casingDepth * 0.45);
    group.add(floorContact);

    // Subtle polished-concrete Tauari reflection in front of the door base
    const floorReflect = new THREE.Mesh(
      new THREE.PlaneGeometry(outerW * 0.92, 0.9),
      floorReflectMat
    );
    floorReflect.rotation.x = -Math.PI / 2;
    floorReflect.position.set(0, 0.004, casingDepth + 0.45);
    group.add(floorReflect);

    // Soft architectural wall-washer cone descending from above signage onto the wood frame
    const washH = 1.55;
    const wallWash = new THREE.Mesh(
      new THREE.PlaneGeometry(outerW * 1.08, washH),
      wallWashMat
    );
    // Center so the cone falls from overhead signage onto the top of the casing
    wallWash.position.set(0, doorHeight + casingWidth + 0.28, 0.012);
    group.add(wallWash);

    // 4. Matching Tauari Solid-Wood Architectural Outer Casing (Guarnição)
    const leftCasing = new THREE.Mesh(
      new THREE.BoxGeometry(casingWidth, doorHeight, casingDepth),
      casingVertMat
    );
    leftCasing.position.set(-doorWidth / 2 - casingWidth / 2, doorHeight / 2, casingDepth / 2);
    group.add(leftCasing);

    const rightCasing = new THREE.Mesh(
      new THREE.BoxGeometry(casingWidth, doorHeight, casingDepth),
      casingVertMat
    );
    rightCasing.position.set(doorWidth / 2 + casingWidth / 2, doorHeight / 2, casingDepth / 2);
    group.add(rightCasing);

    const topCasing = new THREE.Mesh(
      new THREE.BoxGeometry(outerW, casingWidth, casingDepth),
      casingHorizMat
    );
    topCasing.position.set(0, doorHeight + casingWidth / 2, casingDepth / 2);
    group.add(topCasing);

    // Subtle dark inner rebate inside the wood frame
    const innerLeftStop = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, doorHeight, casingDepth * 0.45),
      gapShadowMat
    );
    innerLeftStop.position.set(-doorWidth / 2 + 0.006, doorHeight / 2, casingDepth * 0.25);
    group.add(innerLeftStop);

    const innerRightStop = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, doorHeight, casingDepth * 0.45),
      gapShadowMat
    );
    innerRightStop.position.set(doorWidth / 2 - 0.006, doorHeight / 2, casingDepth * 0.25);
    group.add(innerRightStop);

    const innerTopStop = new THREE.Mesh(
      new THREE.BoxGeometry(doorWidth, 0.016, casingDepth * 0.45),
      gapShadowMat
    );
    innerTopStop.position.set(0, doorHeight - 0.006, casingDepth * 0.25);
    group.add(innerTopStop);

    // 5. Tauari Solid-Wood Pivot Door Leaf (2 Vertical Stiles + 7 Grooved Horizontal Slats)
    const pivot = new THREE.Group();
    pivot.position.set(-doorWidth / 2, 0, casingDepth * 0.62);
    group.add(pivot);

    const leafW = doorWidth - perimeterGap * 2;
    const leafH = doorHeight - perimeterGap;
    const leafCenterX = doorWidth / 2;
    const leafCenterY = leafH / 2 + 0.005;

    // Dark recessed solid core behind the carved V-grooves
    const coreSlab = new THREE.Mesh(
      new THREE.BoxGeometry(leafW - 0.004, leafH - 0.004, leafDepth * 0.72),
      grooveDarkMat
    );
    coreSlab.position.set(leafCenterX, leafCenterY, 0);
    pivot.add(coreSlab);

    const stileW = leafW * 0.135;
    const verticalGroove = 0.012;
    const centerFieldW = leafW - stileW * 2 - verticalGroove * 2;

    // Left vertical Tauari wood stile
    const leftStile = new THREE.Mesh(
      new THREE.BoxGeometry(stileW, leafH, leafDepth),
      stileMatLeft
    );
    leftStile.position.set(perimeterGap + stileW / 2, leafCenterY, 0);
    pivot.add(leftStile);

    // Right vertical Tauari wood stile
    const rightStile = new THREE.Mesh(
      new THREE.BoxGeometry(stileW, leafH, leafDepth),
      stileMatRight
    );
    rightStile.position.set(doorWidth - perimeterGap - stileW / 2, leafCenterY, 0);
    pivot.add(rightStile);

    // 7 Clean Horizontal Tauari Wood Slats separated by crisp dark horizontal grooves (frisos)
    const slatCount = 7;
    const horizGroove = 0.014;
    const slatH = (leafH - horizGroove * (slatCount - 1)) / slatCount;

    for (let s = 0; s < slatCount; s++) {
      const slatY = 0.005 + slatH / 2 + s * (slatH + horizGroove);
      const slatMat = slatMats[(s + doorIdx * 2) % slatMats.length];

      const slatMesh = new THREE.Mesh(
        new THREE.BoxGeometry(centerFieldW, slatH, leafDepth),
        slatMat
      );
      slatMesh.position.set(leafCenterX, slatY, 0);
      pivot.add(slatMesh);
    }

    // Stainless steel magnetic latch plate on the right edge (visible when door opens)
    const edgeLatch = new THREE.Mesh(
      new THREE.BoxGeometry(0.005, 0.22, 0.028),
      stainlessMat
    );
    edgeLatch.position.set(doorWidth - perimeterGap + 0.001, leafH * 0.44, 0);
    pivot.add(edgeLatch);

    // 6. Brushed Stainless Steel Hardware (Long Tubular Pull Handle + Square Lock Escutcheon)
    // Positioned right along the inner right seam just like the reference Tauari pivot door
    const handleX = doorWidth - perimeterGap - stileW - verticalGroove - 0.075;
    const handleY = leafH * 0.46;
    const handleLen = leafH * 0.36;
    const handleRadius = 0.022;
    const handleProjection = 0.072;

    // Front & back coordinated stainless tubular pull bars
    [-1, 1].forEach((sideSign) => {
      const zFace = sideSign * (leafDepth / 2);

      const pullBar = new THREE.Mesh(
        new THREE.CylinderGeometry(handleRadius, handleRadius, handleLen, 24),
        stainlessMat
      );
      pullBar.position.set(handleX, handleY, zFace + sideSign * handleProjection);
      pivot.add(pullBar);

      // Clean flat-beveled stainless end caps
      [-1, 1].forEach((endDir) => {
        const cap = new THREE.Mesh(
          new THREE.CylinderGeometry(handleRadius * 0.94, handleRadius, 0.008, 24),
          stainlessMat
        );
        cap.position.set(
          handleX,
          handleY + endDir * (handleLen / 2 + 0.004),
          zFace + sideSign * handleProjection
        );
        pivot.add(cap);
      });

      // Sleek cylindrical standoffs
      [-handleLen * 0.36, handleLen * 0.36].forEach((offsetY) => {
        const standoff = new THREE.Mesh(
          new THREE.CylinderGeometry(0.013, 0.013, handleProjection, 16),
          stainlessMat
        );
        standoff.rotation.x = Math.PI / 2;
        standoff.position.set(
          handleX,
          handleY + offsetY,
          zFace + sideSign * (handleProjection / 2)
        );
        pivot.add(standoff);
      });
    });

    // Modern square stainless steel lock escutcheon (roseta quadrada) on the right vertical stile
    const lockX = doorWidth - perimeterGap - stileW * 0.5;
    const lockY = handleY - handleLen * 0.04;
    const escutcheon = new THREE.Mesh(
      new THREE.BoxGeometry(0.064, 0.064, 0.012),
      stainlessMat
    );
    escutcheon.position.set(lockX, lockY, leafDepth / 2 + 0.006);
    pivot.add(escutcheon);

    const lockCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 0.006, 16),
      stainlessMat
    );
    lockCore.rotation.x = Math.PI / 2;
    lockCore.position.set(lockX, lockY, leafDepth / 2 + 0.012);
    pivot.add(lockCore);

    const keyhole = new THREE.Mesh(
      new THREE.BoxGeometry(0.005, 0.018, 0.004),
      keyholeDarkMat
    );
    keyhole.position.set(lockX, lockY - 0.002, leafDepth / 2 + 0.015);
    pivot.add(keyhole);

    // 7. Crisp Architectural Overhead Signage ("01 / A GALERIA", etc.)
    const signTex = createDoorSignTexture(config.indexLabel, config.title, maxAnisotropy);
    const signWidth = doorWidth * 1.18;
    const signPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(signWidth, signWidth * (320 / 1024)),
      new THREE.MeshBasicMaterial({
        map: signTex,
        transparent: true,
        depthWrite: false,
      })
    );
    signPlane.position.set(0, doorHeight + casingWidth + 0.46, 0.04);
    group.add(signPlane);

    // 8. Invisible Raycast Hitbox covering the full doorway + signage
    const hitMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(doorWidth + casingWidth * 2.2, doorHeight + 0.85),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(0, doorHeight / 2 + 0.28, casingDepth + 0.06);
    hitMesh.userData = { portalDoorId: config.id, route: config.route };
    group.add(hitMesh);

    container.add(group);
    doors.push({
      config,
      group,
      pivot,
      hitMesh,
      glowMat,
      currentAngle: 0,
      targetAngle: 0,
      currentGlow: 0.24,
      targetGlow: 0.24,
    });
  });

  // Minimalist negative baseboard (tabica negativa) on back wall between/beside doors
  const halfOuter = outerW / 2;
  const doorXs = configs.map((c) => c.xOffset);
  const doorSpans = doorXs.map((x) => ({ left: x - halfOuter, right: x + halfOuter }));
  const wallFaceZ = backWallZ + 0.021;
  const baseboardH = 0.035;
  const baseboardY = 0.018;
  const wallLeft = -hallHalfW;
  const wallRight = hallHalfW;
  const gaps: { left: number; right: number }[] = [];
  let cursor = wallLeft;
  for (const span of doorSpans) {
    if (span.left - cursor > 0.02) {
      gaps.push({ left: cursor, right: span.left });
    }
    cursor = span.right;
  }
  if (wallRight - cursor > 0.02) {
    gaps.push({ left: cursor, right: wallRight });
  }

  gaps.forEach(({ left, right }) => {
    const w = right - left;
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(w, baseboardH, 0.012),
      baseboardMat
    );
    strip.position.set((left + right) / 2, baseboardY, wallFaceZ);
    container.add(strip);
  });

  // Smooth exponential damping for door swing, warm interior radiance, and floor light spill
  const updateDoors = (dt: number) => {
    const ease = 1 - Math.exp(-7.2 * Math.min(dt, 0.05));
    doors.forEach((door, idx) => {
      door.currentAngle += (door.targetAngle - door.currentAngle) * ease;
      door.currentGlow += (door.targetGlow - door.currentGlow) * ease;

      door.pivot.rotation.y = door.currentAngle;
      door.glowMat.opacity = Math.min(1, Math.max(0.2, door.currentGlow));

      const openRatio = Math.min(1, Math.abs(door.currentAngle) / 0.45);
      floorSpillMats[idx].opacity = openRatio * 0.72;
    });
  };

  // Safe deduplicated disposal (envMap is owned by the caller — never disposed here)
  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();

    container.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          materials.add(m);
          const std = m as THREE.MeshPhysicalMaterial;
          if (std.map) textures.add(std.map);
          if (std.bumpMap) textures.add(std.bumpMap);
          if (std.roughnessMap) textures.add(std.roughnessMap);
        });
      }
    });

    geometries.forEach((g) => g.dispose());
    textures.forEach((t) => t.dispose());
    materials.forEach((m) => m.dispose());
  };

  return { container, doors, updateDoors, dispose };
}
