"use client";

import { useLayoutEffect, useRef } from "react";
import { ARTWORKS } from "@/app/acervo/prints-data";

type OrbitArtworkPanel = {
  /** Azimuth angle on the 3D cylinder (degrees). */
  phi: number;
  /** Angular width of the curved panel (degrees). */
  arc: number;
  /** Vertical offset relative to the ring center (px). */
  y: number;
  /** Panel height (px). */
  height: number;
  /** Artwork id from app/acervo/prints-data.ts. */
  artworkId: string;
};

/**
 * 11 curved artwork panels distributed around the 360° cylinder (R = 339px),
 * adapted directly from @floodesign/orbit-cards-hero.
 */
const ORBIT_PANELS: OrbitArtworkPanel[] = [
  { phi: -22, arc: 22, y: -56, height: 130, artworkId: "olhos-1" },
  { phi: 8, arc: 20, y: 68, height: 120, artworkId: "orange-ball" },
  { phi: 44, arc: 19, y: -14, height: 146, artworkId: "cubo-blue" },
  { phi: 78, arc: 20, y: 80, height: 118, artworkId: "pulso" },
  { phi: 112, arc: 18, y: -48, height: 140, artworkId: "verte-pantone" },
  { phi: 146, arc: 19, y: 36, height: 132, artworkId: "silencio-azul" },
  { phi: 180, arc: 21, y: -60, height: 124, artworkId: "olhos-2" },
  { phi: -146, arc: 18, y: 52, height: 140, artworkId: "aura-quadriptico" },
  { phi: -112, arc: 18, y: -34, height: 138, artworkId: "peach-pantone" },
  { phi: -78, arc: 19, y: 74, height: 126, artworkId: "entre-ondas" },
  { phi: -48, arc: 18, y: 18, height: 136, artworkId: "spikes-formas" },
];

const ARTWORK_IMAGE_BY_ID = new Map(
  ARTWORKS.map((artwork) => [artwork.id, artwork.images[0]]),
);

const STAGE_WIDTH = 1120;
const STAGE_HEIGHT = 560;
const CYLINDER_RADIUS = 339;
const MAX_STRIP_STEP_DEG = 3.4;

const ORBIT_CSS = `
.raw-oh-stage-wrap {
  position: relative;
  width: 100%;
  max-width: ${STAGE_WIDTH}px;
  height: calc(${STAGE_HEIGHT}px * var(--oh-s, 1));
  margin-left: auto;
  margin-right: auto;
}
.raw-oh-stage {
  position: absolute;
  left: 50%;
  top: 0;
  width: ${STAGE_WIDTH}px;
  height: ${STAGE_HEIGHT}px;
  margin-left: ${-STAGE_WIDTH / 2}px;
  transform: scale(var(--oh-s, 1));
  transform-origin: top center;
}
.raw-oh-scene {
  position: absolute;
  inset: 0;
  width: ${STAGE_WIDTH}px;
  height: ${STAGE_HEIGHT}px;
  perspective: 1980px;
  perspective-origin: 690px 315px;
  pointer-events: none;
}
.raw-oh-world {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}
.raw-oh-portrait {
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 500px;
  height: 500px;
  margin-left: -250px;
  max-width: none;
  object-fit: contain;
  object-position: bottom center;
  transform: translateZ(0);
  user-select: none;
}
.raw-oh-ringwrap {
  position: absolute;
  left: ${STAGE_WIDTH / 2}px;
  top: 280px;
  width: 0;
  height: 0;
  transform-style: preserve-3d;
}
.raw-oh-orb {
  position: absolute;
  left: 0;
  top: 0;
  transform-style: preserve-3d;
  transform: rotateX(15.7deg) rotateZ(-2.8deg);
}
.raw-oh-spin,
.raw-oh-pnl {
  position: absolute;
  left: 0;
  top: 0;
  transform-style: preserve-3d;
}
.raw-oh-path {
  position: absolute;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(26, 24, 22, 0.13);
  clip-path: inset(0 0 50% 0);
}
.raw-oh-st {
  position: absolute;
  overflow: hidden;
  transition: opacity 0.45s ease;
}
.raw-oh-pn {
  position: absolute;
  left: 0;
  top: 0;
  border-radius: 2px;
  overflow: hidden;
  background-color: #eae8e1;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  box-shadow:
    inset 0 0 0 1px rgba(26, 24, 22, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 14px 28px -18px rgba(26, 24, 22, 0.28);
}
.raw-oh-pnl.bk .raw-oh-st {
  opacity: 0.4;
}
`;

export interface GaleriaFundadoraOrbitaProps {
  /** Seconds for one full rotation of the 3D artwork ring. */
  ringSeconds?: number;
}

export default function GaleriaFundadoraOrbita({
  ringSeconds = 48,
}: GaleriaFundadoraOrbitaProps) {
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  // Scale the 1120px 3D orbit stage proportionally to the container width.
  useLayoutEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;

    const updateScale = (width: number) => {
      if (width <= 0) return;
      const scale = Math.min(1, width / STAGE_WIDTH);
      el.style.setProperty("--oh-s", String(scale));
    };

    updateScale(el.getBoundingClientRect().width);

    const ro = new ResizeObserver(([entry]) => {
      if (entry) updateScale(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build the 3D cylinder of curved artwork panels and animate its rotation.
  useLayoutEffect(() => {
    const spin = spinRef.current;
    if (!spin || !spin.parentNode) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isStill =
      prefersReducedMotion ||
      (typeof window !== "undefined" && /[?&]still/.test(window.location.search));

    const speedDegPerSec = 360 / ringSeconds;
    const rad = Math.PI / 180;

    spin.innerHTML = "";
    spin.parentNode.querySelector(".raw-oh-path")?.remove();

    const path = document.createElement("div");
    path.className = "raw-oh-path";
    const pathDiameter = 2 * (CYLINDER_RADIUS + 3);
    path.style.width = `${pathDiameter}px`;
    path.style.height = `${pathDiameter}px`;
    path.style.left = `${-(CYLINDER_RADIUS + 3)}px`;
    path.style.top = `${-(CYLINDER_RADIUS + 3)}px`;
    path.style.transform = "translateY(-48px) rotateX(90deg)";
    spin.parentNode.insertBefore(path, spin);

    const panels = ORBIT_PANELS.map((panel) => {
      const imageSrc = ARTWORK_IMAGE_BY_ID.get(panel.artworkId) ?? ARTWORKS[0].images[0];
      const n = Math.ceil(panel.arc / MAX_STRIP_STEP_DEG);
      const d = panel.arc / n;
      const panelWidth = CYLINDER_RADIUS * panel.arc * rad;
      const slice = panelWidth / n;
      const chord = 2 * CYLINDER_RADIUS * Math.sin((d * rad) / 2) + 1.2;
      const stripZ = CYLINDER_RADIUS * Math.cos((d * rad) / 2);

      const panelEl = document.createElement("div");
      panelEl.className = "raw-oh-pnl";

      const fragment = document.createDocumentFragment();
      for (let i = 0; i < n; i++) {
        const angle = panel.phi - panel.arc / 2 + d * (i + 0.5);

        const strip = document.createElement("div");
        strip.className = "raw-oh-st";
        strip.style.width = `${chord.toFixed(2)}px`;
        strip.style.height = `${panel.height}px`;
        strip.style.left = `${(-chord / 2).toFixed(2)}px`;
        strip.style.top = `${panel.y - panel.height / 2}px`;
        strip.style.transform = `rotateY(${angle.toFixed(3)}deg) translateZ(${stripZ.toFixed(2)}px)`;

        const offsetWrap = document.createElement("div");
        offsetWrap.style.position = "absolute";
        offsetWrap.style.top = "0";
        offsetWrap.style.left = `${(-(i * slice) - (chord - slice) / 2).toFixed(2)}px`;

        const face = document.createElement("div");
        face.className = "raw-oh-pn";
        face.style.width = `${panelWidth.toFixed(1)}px`;
        face.style.height = `${panel.height}px`;
        face.style.backgroundImage = `url("${imageSrc}")`;

        offsetWrap.appendChild(face);
        strip.appendChild(offsetWrap);
        fragment.appendChild(strip);
      }

      panelEl.appendChild(fragment);
      spin.appendChild(panelEl);

      return { el: panelEl, phi: panel.phi, back: null as boolean | null };
    });

    const place = (angleDeg: number) => {
      spin.style.transform = `rotateY(${angleDeg.toFixed(2)}deg)`;
      for (const p of panels) {
        const isBack = Math.cos((p.phi + angleDeg) * rad) < 0.02;
        if (isBack !== p.back) {
          p.back = isBack;
          p.el.classList.toggle("bk", isBack);
        }
      }
    };

    place(0);
    if (isStill) {
      return () => {
        path.remove();
      };
    }

    let rafId = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      place(((now - t0) / 1000) * speedDegPerSec);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      path.remove();
    };
  }, [ringSeconds]);

  return (
    <section
      aria-labelledby="galeria-fundadora-title"
      data-nav-tone="light"
      className="relative w-full overflow-x-clip bg-[#F4F3EF] pt-32 text-[#1A1816] md:pt-40"
    >
      <style>{ORBIT_CSS}</style>

      {/* Editorial header */}
      <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
        <p className="font-tight text-[12px] font-medium uppercase tracking-[0.22em] text-[#1A1816]/55 md:text-[14px]">
          FUNDADORA · CURADORIA AUTORAL
        </p>

        <h2
          id="galeria-fundadora-title"
          className="mt-4 font-instrument-serif text-[clamp(3.75rem,8vw,7.5rem)] font-normal leading-[0.95] tracking-[-0.03em] text-[#1A1816]"
        >
          Jamile Elias
        </h2>
      </div>

      {/* 3D Orbit Stage + Side Editorial Micro-details */}
      <div className="relative mx-auto mt-6 w-full max-w-[1440px] px-4 md:mt-2 md:px-10">
        <div ref={stageWrapRef} className="raw-oh-stage-wrap">
          <div className="raw-oh-stage">
            <div className="raw-oh-scene">
              <div className="raw-oh-world">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/jamile-orbita.webp"
                  alt="Jamile Elias, fundadora e curadora da RAW Galeria de Arte"
                  width={500}
                  height={500}
                  className="raw-oh-portrait"
                />
                <div className="raw-oh-ringwrap" aria-hidden="true">
                  <div className="raw-oh-orb">
                    <div ref={spinRef} className="raw-oh-spin" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Left micro-detail (hidden on small screens to avoid crowding) */}
        <div className="pointer-events-none hidden md:block">
          <div className="absolute bottom-10 left-8 max-w-[24ch] lg:bottom-14 lg:left-14">
            <span
              aria-hidden="true"
              className="mb-3 block h-px w-7 bg-[#1A1816]/25"
            />
            <p className="font-tight text-[13px] leading-[1.55] tracking-[-0.01em] text-[#1A1816]/60">
              Curadoria que aproxima artistas contemporâneos, colecionadores e
              projetos de arquitetura.
            </p>
          </div>

          {/* Right micro-detail */}
          <div className="absolute right-8 bottom-10 max-w-[24ch] text-right lg:right-14 lg:bottom-14">
            <span
              aria-hidden="true"
              className="mb-3 ml-auto block h-px w-7 bg-[#1A1816]/25"
            />
            <p className="font-tight text-[13px] leading-[1.55] tracking-[-0.01em] text-[#1A1816]/60">
              Obras únicas · Certificado de autenticidade · Maringá, PR
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
