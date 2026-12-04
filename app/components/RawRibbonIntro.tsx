"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

const DURATION = 4.4;
const DISMISS_MS = 900;
const REDUCED = "(prefers-reduced-motion: reduce)";

const ARTWORKS = [
  "/assets/olhos-1.png",
  "/assets/aura-quadriptico.png",
  "/assets/pulso-1.png",
  "/assets/pulso-2.png",
  "/assets/pulso-3.png",
  "/assets/pulso-4.png",
  "/assets/olhos-2.png",
  "/assets/verte-pantone.png",
  "/assets/peach-pantone.png",
  "/assets/cubo-blue.png",
  "/assets/silencio-azul.png",
  "/assets/entre-ondas.png",
  "/assets/spikes-formas.png",
  "/assets/orange-ball.png",
];

// EXACT constants from Vante original — DO NOT CHANGE ANY NUMBER:
const SAMPLES = 1200;
const PH0 = -1.5;
const PH1 = Math.PI * 2 + 1.35;
const CARD_W = 2.1;
const CARD_H = 1.32;
const GAP = 0.03;
const STEP = CARD_W + GAP;
const NX = 28;
const NY = 3;
const FOV = 35;
const RIB_A = 0.14;
const RIB_B = 0.63;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

// EXACT vertex & fragment shaders from Vante original:
const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fs = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

type CardItem = {
  i: number;
  geo: THREE.PlaneGeometry;
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
};

// EXACT buildPath() from Vante original:
function buildPath() {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, ph = mix(PH0, PH1, t), cs = Math.cos(ph), u = 2 * t - 1;
    const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
    const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
    pts.push(
      new THREE.Vector3(
        edge * Math.sin(ph) * depth * 0.561,
        0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
        -depth
      )
    );
  }
  const path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  path.arcLengthDivisions = 1500;
  const PATH_L = path.getLength();
  const pathP: THREE.Vector3[] = [];
  const pathT: THREE.Vector3[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    pathP.push(path.getPointAt(u));
    pathT.push(path.getTangentAt(u));
  }
  return { PATH_L, pathP, pathT };
}

// EXACT poseRibbon() vertex deformation from Vante original:
const op = new THREE.Vector3(), ot = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();
function poseRibbon(c: CardItem, head: number, PATH_L: number, pathP: THREE.Vector3[], pathT: THREE.Vector3[]) {
  const pos = c.geo.attributes.position as THREE.BufferAttribute;
  const centre = head - c.i * STEP;
  for (let iy = 0; iy <= NY; iy++) {
    for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix;
      const lu = ix / NX - 0.5;
      const lv = 0.5 - iy / NY;
      const s = centre + lu * CARD_W;
      const f = clamp(s / PATH_L) * SAMPLES;
      const idx = Math.min(SAMPLES - 1, Math.floor(f));
      const frac = f - idx;
      op.lerpVectors(pathP[idx]!, pathP[idx + 1]!, frac);
      ot.lerpVectors(pathT[idx]!, pathT[idx + 1]!, frac).normalize();
      up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
      vp.copy(op).addScaledVector(up, lv * CARD_H);
      pos.setXYZ(k, vp.x, vp.y, vp.z);
    }
  }
  pos.needsUpdate = true;
}

function holdHero() {
  const hero = document.getElementById("inicio");
  if (!hero || hero.dataset.rawIntroHold === "1") return;
  hero.dataset.rawIntroHold = "1";
  // Park the hero just below the fold so its inView opening waits,
  // without changing layout (the overlay covers the viewport).
  hero.style.transform = "translate3d(0,100vh,0)";
  hero.style.pointerEvents = "none";
}

function releaseHero() {
  const hero = document.getElementById("inicio");
  if (!hero || hero.dataset.rawIntroHold !== "1") return;
  delete hero.dataset.rawIntroHold;
  hero.style.transform = "";
  hero.style.pointerEvents = "";
}

function refreshScrollTriggers() {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export default function RawRibbonIntro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const l1Ref = useRef<HTMLParagraphElement>(null);
  const l2Ref = useRef<HTMLParagraphElement>(null);
  const capRef = useRef<HTMLParagraphElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  useLayoutEffect(() => {
    if (window.matchMedia(REDUCED).matches || window.scrollY > 2) {
      setActive(false);
      refreshScrollTriggers();
      return;
    }
    holdHero();
    return () => {
      releaseHero();
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia(REDUCED).matches) return;

    const host = hostRef.current;
    const root = rootRef.current;
    const glow = glowRef.current;
    const cross = crossRef.current;
    const l1 = l1Ref.current;
    const l2 = l2Ref.current;
    const cap = capRef.current;
    if (!host || !root || !glow || !cross || !l1 || !l2 || !cap) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      releaseHero();
      refreshScrollTriggers();
      setActive(false);
      return;
    }

    if (!renderer.getContext()) {
      renderer.dispose();
      releaseHero();
      refreshScrollTriggers();
      setActive(false);
      return;
    }

    let alive = true;
    let ended = false;
    let raf = 0;
    let heroReleased = false;
    let dismiss = false;
    let dismissAt = 0;
    let dismissFrom = 0;
    let pp = 0;
    const started = performance.now();

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    camera.position.set(0, 0, 0);

    const { PATH_L, pathP, pathT } = buildPath();
    const loader = new THREE.TextureLoader();
    const cardAspect = CARD_W / CARD_H;
    const placeholder = new THREE.DataTexture(new Uint8Array([19, 19, 19, 255]), 1, 1);
    placeholder.colorSpace = THREE.NoColorSpace;
    placeholder.needsUpdate = true;

    const cards: CardItem[] = ARTWORKS.map((src, i) => {
      const geo = new THREE.PlaneGeometry(CARD_W, CARD_H, NX, NY);
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          map: { value: placeholder },
          cover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: cardAspect },
          ready: { value: 0 },
          radius: { value: 0.045 },
        },
        vertexShader: vs,
        fragmentShader: fs,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: true,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      const card: CardItem = { i, geo, mesh, mat };
      loader.load(
        src,
        (tex) => {
          if (!alive) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.NoColorSpace;
          tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = true;
          tex.needsUpdate = true;
          const image = tex.image as { width: number; height: number };
          const imageAspect = image.width / image.height;
          const cover = mat.uniforms.cover!.value as THREE.Vector2;
          if (imageAspect > cardAspect) cover.set(cardAspect / imageAspect, 1);
          else cover.set(1, imageAspect / cardAspect);
          mat.uniforms.map!.value = tex;
          mat.uniforms.ready!.value = 1;
        },
        undefined,
        () => {
          mat.uniforms.ready!.value = 0;
        },
      );
      return card;
    });

    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };

    const unlockHero = () => {
      if (heroReleased) return;
      heroReleased = true;
      releaseHero();
    };

    const finish = () => {
      if (!alive) return;
      alive = false;
      ended = true;
      unlockHero();
      cancelAnimationFrame(raf);
      setActive(false);
    };

    const armDismiss = () => {
      if (dismiss) return;
      dismiss = true;
      dismissAt = performance.now();
      dismissFrom = pp;
    };

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY > 0) armDismiss();
    };
    const onScroll = () => {
      if (window.scrollY > 2) armDismiss();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
        armDismiss();
      }
    };
    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      if (touchY - y > 12) armDismiss();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    resize();
    if (window.scrollY > 2) armDismiss();

    const frame = (now: number) => {
      if (!alive) return;

      if (dismiss) {
        const t = clamp((now - dismissAt) / DISMISS_MS);
        pp = mix(dismissFrom, 1, out(t));
      } else {
        pp = clamp((now - started) / (DURATION * 1000));
      }

      // EXACT headline & ribbon progression formulas:
      const rise = 1 - out(span(pp, 0, 0.12));
      const run = mix(-50, 76, span(pp, 0, 0.58));
      l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
      l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
      cap.style.opacity = String(1 - span(pp, 0.52, 0.57));
      cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
      const intro = 1 - span(pp, 0, 0.05);
      glow.style.opacity = String(intro);
      cross.style.opacity = String(intro);

      const pr = span(pp, RIB_A, RIB_B);
      const head = mix(0, PATH_L + cards.length * STEP, pr);
      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        c.mesh.visible = s > CARD_W && s < end;
        if (c.mesh.visible) poseRibbon(c, head, PATH_L, pathP, pathT);
      }

      root.style.opacity = String(1 - span(pp, 0.72, 0.96));
      if (pp >= 0.72) unlockHero();

      renderer.render(scene, camera);

      if (pp >= 1) {
        finish();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      for (const c of cards) {
        const tex = c.mat.uniforms.map?.value as THREE.Texture | null;
        if (tex && tex !== placeholder) tex.dispose();
        c.mat.dispose();
        c.geo.dispose();
        scene.remove(c.mesh);
      }
      placeholder.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
      if (ended) refreshScrollTriggers();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div ref={rootRef} id="raw-ribbon-intro" aria-hidden="true">
      <style>{`
        #raw-ribbon-intro{
          position:fixed;
          inset:0;
          z-index:60;
          width:100%;
          height:100vh;
          overflow:hidden;
          pointer-events:none;
          background:#0a0a0b;
          color:#fff;
        }
        #glow{
          position:absolute;
          top:50%;
          left:50%;
          width:70vh;
          height:70vh;
          transform:translate(-50%,-50%);
          border-radius:50%;
          background:radial-gradient(circle,rgba(255,255,255,.22) 0%,rgba(255,255,255,.06) 36%,transparent 70%);
          z-index:1;
        }
        #cross{
          position:absolute;
          top:50%;
          left:50%;
          width:22px;
          height:22px;
          transform:translate(-50%,-50%);
          z-index:2;
        }
        #cross:before,#cross:after{
          content:"";
          position:absolute;
          left:50%;
          top:50%;
          background:#fff;
          transform:translate(-50%,-50%);
        }
        #cross:before{width:1px;height:100%}
        #cross:after{width:100%;height:1px}
        #gl{position:absolute;inset:0;z-index:3}
        #l1,#l2{
          position:absolute;
          left:0;
          z-index:4;
          width:100%;
          margin:0;
          text-align:center;
          white-space:nowrap;
          line-height:1;
          font-weight:500;
          color:#fff;
          font-size:clamp(40px,6.7vw,130px);
          letter-spacing:-.055em;
        }
        #l1{top:calc(50% - .98em)}
        #l2{top:calc(50% + .03em)}
        #l1 span{margin-right:15vw}
        #l2 span{margin-left:15vw}
        #cap{
          position:absolute;
          left:50%;
          top:50%;
          z-index:4;
          width:max-content;
          max-width:92vw;
          margin:0;
          text-align:center;
          font-size:clamp(10px,1.15vw,13px);
          font-weight:400;
          letter-spacing:.22em;
          line-height:1.45;
          text-transform:uppercase;
          color:#fff;
        }
        @media (prefers-reduced-motion:reduce){
          #raw-ribbon-intro{display:none !important}
        }
      `}</style>
      <div ref={glowRef} id="glow" />
      <div ref={crossRef} id="cross" />
      <div ref={hostRef} id="gl" />
      <p
        ref={l1Ref}
        id="l1"
        style={{ transform: "translate3d(-50vw,34vh,0)" }}
      >
        <span>RAW</span>
      </p>
      <p
        ref={l2Ref}
        id="l2"
        style={{ transform: "translate3d(50vw,34vh,0)" }}
      >
        <span>GALERIA DE ARTES</span>
      </p>
      <p
        ref={capRef}
        id="cap"
        style={{ transform: "translate(-50%,calc(-50% + 34vh))" }}
      >
        CURADORIA CONTEMPORÂNEA E OBRAS ORIGINAIS.
      </p>
    </div>
  );
}
