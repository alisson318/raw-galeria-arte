"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Caveat } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AsciiArt } from "./ascii-art";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * RAW editorial horizontal story — adapted from the MIT Photo Album Scroll
 * Template (Kedhareswer Naidu / 21st.dev). Desktop uses GSAP ScrollTrigger
 * pin + scrubbed translateX; mobile + reduced-motion fall back to a vertical stack.
 *
 * Clothesline Polaroid sources reused here:
 * - /assets/galeria-1.jpeg … /assets/galeria-6.jpeg (+ galeria-7.jpg spare)
 */

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-caveat",
});

const VIDEO_SRC =
  "https://www.youtube.com/embed/6myXvhOb8J0?autoplay=1&controls=1&rel=0&modestbranding=1";

type Photo = { src: string; alt: string };

const HERO_PHOTOS: [Photo, Photo] = [
  {
    src: "/assets/galeria-1.jpeg",
    alt: "Espaço da RAW Galeria com obras nas paredes",
  },
  {
    src: "/assets/galeria-2.jpeg",
    alt: "Detalhe de obras e canto da galeria",
  },
];

const CLUSTER: [
  Photo & { label: string },
  Photo & { label: string },
  Photo & { label: string },
] = [
  {
    src: "/assets/galeria-3.jpeg",
    alt: "Composição de obras na parede da galeria",
    label: "Para arquitetos",
  },
  {
    src: "/assets/galeria-4.jpeg",
    alt: "Ambiente da galeria com sofá e obras",
    label: "Design de interiores",
  },
  {
    src: "/assets/galeria-5.jpeg",
    alt: "Jamile e ambientação de obras na RAW",
    label: "Ambientação sob medida",
  },
];

export function sheetX(scrollY: number, top: number, range: number) {
  if (range <= 0) return 0;
  const p = Math.min(1, Math.max(0, (scrollY - top) / range));
  return -p * range;
}

export function drift(
  centre: number,
  x: number,
  viewW: number,
  depth: number,
) {
  return (centre + x - viewW / 2) * depth;
}

const CSS = `
.raw-story{position:relative;--paper:#FFFFFF;--ink:#000000;--soft:#737373;
  --u:calc(min(var(--h),64vw) / 100);color:var(--ink);font-family:ui-serif,Georgia,"Times New Roman",serif;background:#FFFFFF}
.raw-story *,.raw-story *::before,.raw-story *::after{box-sizing:border-box}
.raw-story img{max-width:none;display:block}
.raw-desktop{position:relative;width:100%;height:100svh;overflow:hidden;background:#FFFFFF}
.raw-track{position:relative;display:flex;flex-direction:row;flex-wrap:nowrap;align-items:stretch;height:100%;width:max-content;will-change:transform;background:#FFFFFF}
.raw-sky{position:absolute;right:0;top:0;bottom:0;width:130vw;z-index:1;pointer-events:none;overflow:hidden;background:#FFFFFF}
.raw-sky img{display:none}
.raw-sky-fade{position:absolute;inset:0;background:#FFFFFF;pointer-events:none}
.raw-paper{position:relative;z-index:2;flex:none;height:100%;width:calc(var(--u)*233);padding-top:1.5rem;box-sizing:border-box;background:transparent}
.raw-paper::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:#FFFFFF}
.raw-paper-inner{position:relative;z-index:2;width:100%;height:100%}
.raw-at{position:absolute}
.raw-copy{font-size:calc(var(--u)*3.55);line-height:1.32;letter-spacing:-.02em;color:var(--soft);margin:0;font-weight:400;text-wrap:pretty}
.raw-copy b,.raw-copy .raw-ink{font-weight:500;color:var(--ink)}
.raw-note{font-family:var(--font-caveat),"Segoe Print","Comic Sans MS",cursive;font-size:calc(var(--u)*3.1);line-height:1.2;color:#262626;white-space:pre-line}
.raw-arrow{position:absolute;overflow:visible;color:#262626;pointer-events:none}
.raw-arrow path{fill:none;stroke:currentColor;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.raw-card{position:absolute;transform:translate3d(var(--px,0px),0,0)}
.raw-print{width:100%;height:100%;padding:calc(var(--u)*1.15);border-radius:calc(var(--u)*2.4);background:#fff;rotate:var(--r);
  border:1px solid rgba(0,0,0,.06);
  box-shadow:0 16px 40px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.06);
  transition:rotate .6s cubic-bezier(.2,.7,.2,1),transform .6s cubic-bezier(.2,.7,.2,1),box-shadow .6s}
.raw-card:hover .raw-print{rotate:0deg;transform:translateY(calc(var(--u)*-1.2)) scale(1.03);
  box-shadow:0 20px 48px rgba(0,0,0,.14),0 1px 2px rgba(0,0,0,.08)}
.raw-print img,.raw-print span{width:100%;height:100%;object-fit:cover;border-radius:calc(var(--u)*1.6);background:#e8e6e1;display:block}
.raw-pill{display:inline-flex;align-items:center;margin-top:calc(var(--u)*5.5);padding:.85em 1.55em;border-radius:999px;background:#fff;color:#000;
  font-size:calc(var(--u)*2.15);line-height:1;text-decoration:none;border:1px solid rgba(0,0,0,.15);
  box-shadow:0 1px 2px rgba(0,0,0,.06);transition:background .3s,box-shadow .3s,transform .3s}
.raw-pill:hover{background:#fafafa;box-shadow:0 4px 12px rgba(0,0,0,.08);transform:translateY(-1px)}
.raw-pill:focus-visible{outline:2px solid #0a0a0a;outline-offset:3px}
.raw-finale{position:relative;z-index:20;flex:none;background:transparent;pointer-events:none}
.raw-finale .raw-pill{margin-top:1.75rem}
.raw-video{position:relative;z-index:20;width:min(38vw,380px);max-width:100%;aspect-ratio:9/16;border:1px solid rgba(0,0,0,.1);
  box-shadow:0 16px 40px rgba(0,0,0,.12);border-radius:1rem;overflow:hidden;pointer-events:auto;background:#000}
.raw-video-sky{width:280px;max-width:100%;aspect-ratio:9/16;max-height:600px;border-radius:1rem;overflow:hidden;background:#000;
  box-shadow:0 16px 40px rgba(0,0,0,.12);outline:1px solid rgba(0,0,0,.1);pointer-events:auto}
@media (min-width:640px){
  .raw-video-sky{width:320px}
}
@media (min-width:1024px){
  .raw-video-sky{width:auto;height:70vh;max-height:600px}
}
@media (min-width:1280px){
  .raw-paper{padding-top:2rem}
}
@media (max-width:1023px){
  .raw-story-desktop{display:none}
  .raw-story-mobile .raw-video{width:100%}
}
@media (min-width:1024px){.raw-story-mobile{display:none}}
@media (prefers-reduced-motion:reduce){
  .raw-story-desktop{display:none!important}
  .raw-story-mobile{display:block!important}
  .raw-print{transition:none}
  .raw-card:hover .raw-print{transform:none;rotate:var(--r)}
}
`;

const u = (n: number) => `calc(var(--u) * ${n})`;
const at = (
  x: number,
  y: number,
  w?: number,
  h?: number,
): React.CSSProperties => ({
  left: u(x),
  top: u(y),
  ...(w != null ? { width: u(w) } : {}),
  ...(h != null ? { height: u(h) } : {}),
});

function Print({
  photo,
  x,
  y,
  w,
  h,
  r,
  depth,
}: {
  photo: Photo;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  depth: number;
}) {
  return (
    <div className="raw-card" data-depth={depth} style={at(x, y, w, h)}>
      <div className="raw-print" style={{ ["--r" as string]: `${r}deg` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.alt}
          width={Math.round(w * 9)}
          height={Math.round(h * 9)}
          draggable={false}
        />
      </div>
    </div>
  );
}

function Arrow({
  d,
  head,
  x,
  y,
  w,
  h,
  light = false,
}: {
  d: string;
  head: string;
  x: number;
  y: number;
  w: number;
  h: number;
  light?: boolean;
}) {
  return (
    <svg
      className={`raw-arrow${light ? " raw-arrow-light" : ""}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={at(x, y, w, h)}
      aria-hidden
    >
      <path d={d} />
      <path d={head} />
    </svg>
  );
}

function VideoPlayer({ className }: { className?: string }) {
  const [playing, setPlaying] = React.useState(false);

  return (
    <div className={className ?? "raw-video"}>
      {!playing ? (
        <button
          type="button"
          className="relative h-full w-full cursor-pointer group"
          onClick={() => setPlaying(true)}
          aria-label="Reproduzir filme da RAW"
        >
          <Image
            alt="Capa do filme da RAW Galeria de Arte"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            fill
            src="/assets/capa-video-ambientacao-v4.png"
            sizes="380px"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/10">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 shadow-lg transition-transform group-hover:scale-110">
              <svg
                className="ml-1 h-8 w-8 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </button>
      ) : (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={VIDEO_SRC}
          title="Video RAW Galeria"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      )}
    </div>
  );
}

function PhotoFrame({
  photo,
  className,
  rotate,
}: {
  photo: Photo;
  className?: string;
  rotate?: string;
}) {
  return (
    <div
      className={`bg-white p-2.5 md:p-3 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.1)] transition duration-500 hover:scale-[1.02] ${className ?? ""}`}
      style={rotate ? { transform: `rotate(${rotate})` } : undefined}
    >
      <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#e8e6e1]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.alt}
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />
      </div>
    </div>
  );
}

function MobileStory({ handClass }: { handClass: string }) {
  const [c1, c2, c3] = CLUSTER;
  const [p1, p2] = HERO_PHOTOS;

  return (
    <div className="raw-story-mobile bg-white text-black">
      <section className="px-6 py-20 md:px-12">
        <h2 className="font-serif text-3xl md:text-4xl leading-[1.2] tracking-tight max-w-[420px]">
          <span className="text-black">
            Arte contemporânea que transforma espaços{" "}
          </span>
          <span className="text-neutral-500">
            em lugares com alma, identidade e presença.
          </span>
        </h2>
        <Link
          href="/acervo"
          className="mt-8 inline-flex items-center px-6 py-3 rounded-full bg-white text-black text-sm font-serif border border-black/15 shadow-sm hover:bg-neutral-50 transition"
        >
          Explorar o acervo
        </Link>
        <p className={`${handClass} mt-10 text-2xl text-neutral-800`}>
          Deslize para percorrer
        </p>
        <div className="relative mt-8 mx-auto max-w-md">
          <PhotoFrame photo={p1} className="aspect-[4/3] w-[92%] ml-auto" rotate="-2deg" />
          <PhotoFrame
            photo={p2}
            className="aspect-[3/4] w-[58%] -mt-24"
            rotate="-3deg"
          />
        </div>
      </section>

      <section className="px-6 py-16 md:px-12">
        <p className={`${handClass} -rotate-3 text-neutral-800 text-2xl mb-6`}>
          Curadoria autoral
        </p>
        <p className="font-serif max-w-[440px] text-2xl md:text-3xl leading-[1.32]">
          <span className="text-black">
            Reunimos artistas que dão forma ao nosso tempo{" "}
          </span>
          <span className="text-neutral-500">
            — de talentos emergentes a nomes consolidados — com obras originais
            selecionadas pela força técnica, textura e verdade poética.
          </span>
        </p>
      </section>

      <section className="px-6 py-16 md:px-12">
        <div className="flex flex-col gap-14 max-w-lg mx-auto">
          {[c1, c2, c3].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-4">
              <p className={`${handClass} text-2xl text-neutral-800`}>
                {item.label}
              </p>
              <PhotoFrame
                photo={item}
                className="aspect-[3/4] w-[70%] max-w-[260px]"
                rotate={`${item === c2 ? 2 : item === c3 ? -3 : -1}deg`}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 py-16 md:px-12">
        <p className="font-serif max-w-[460px] text-2xl md:text-3xl leading-[1.35]">
          <span className="text-neutral-500">
            Em um tempo em que os interiores se tornaram frios e replicados em
            série.{" "}
          </span>
          <span className="text-black">
            Acreditamos na arte original como ponto de virada — onde curadoria,
            arquitetura e sensibilidade se encontram para criar ambientes
            irrepetíveis.
          </span>
        </p>
        <Link
          href="/acervo"
          className="mt-8 inline-flex items-center px-6 py-3 rounded-full bg-white text-black text-sm font-serif border border-black/15 shadow-sm hover:bg-neutral-50 transition"
        >
          Conhecer o acervo
        </Link>
        <p className={`${handClass} mt-8 text-2xl text-neutral-800 rotate-6`}>
          Consultoria para projetos
        </p>
      </section>

      <section className="relative min-h-screen bg-white px-6 py-24 flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 pointer-events-none overflow-hidden text-black">
          <AsciiArt className="h-full w-full" />
        </div>
        <p
          className={`${handClass} relative z-20 mb-4 text-2xl text-neutral-800`}
        >
          Assista ao filme da RAW
        </p>
        <h2 className="relative z-20 text-black font-serif text-3xl md:text-5xl tracking-tight mb-6 text-center">
          O toque que redefine o espaço.
        </h2>
        <div className="relative z-20 w-full max-w-[320px] md:max-w-[380px] pointer-events-auto">
          <VideoPlayer />
        </div>
      </section>
    </div>
  );
}

function DesktopPaper() {
  const [p1, p2] = HERO_PHOTOS;
  const [c1, c2, c3] = CLUSTER;

  return (
    <div className="raw-paper-inner">
      {/* Block 1 — Opening (lifted; gap-8/10 between copy and photo stack) */}
      <div className="raw-at" style={at(20, 14, 30)}>
        <h2 className="raw-copy" style={{ fontSize: u(4.1), lineHeight: 1.2 }}>
          <span className="raw-ink">
            Arte contemporânea que transforma espaços{" "}
          </span>
          em lugares com alma, identidade e presença.
        </h2>
        <Link href="/acervo" className="raw-pill">
          Explorar o acervo
        </Link>
      </div>
      <Print photo={p1} x={60} y={10} w={42} h={30} r={-2.5} depth={0.05} />
      <Print photo={p2} x={54} y={36} w={27} h={40} r={-3} depth={0.09} />
      <p className="raw-note raw-at" style={at(22, 78)}>
        Deslize para percorrer
      </p>
      <Arrow
        x={26}
        y={82}
        w={12}
        h={7}
        d="M6 6 C0 50 22 84 90 70"
        head="M70 50 L90 70 L68 90"
      />

      {/* Block 2 — Artists & Curation */}
      <p
        className="raw-note raw-at"
        style={{ ...at(108, 16), rotate: "-3deg" }}
      >
        Curadoria autoral
      </p>
      <p className="raw-copy raw-at" style={at(112, 26, 36)}>
        <b>Reunimos artistas que dão forma ao nosso tempo </b>— de talentos
        emergentes a nomes consolidados — com obras originais selecionadas pela
        força técnica, textura e verdade poética.
      </p>

      {/* Block 3 — Three pillars (labels cleared below navbar) */}
      <p className="raw-note raw-at" style={at(162, 14)}>
        {c1.label}
      </p>
      <Print photo={c1} x={156} y={22} w={26} h={40} r={-1} depth={0.04} />
      <Print photo={c2} x={176} y={34} w={27} h={41} r={3} depth={0.1} />
      <Print photo={c3} x={200} y={20} w={29} h={42} r={-3} depth={0.06} />
      <Arrow
        x={204}
        y={10}
        w={6}
        h={8}
        d="M96 18 C56 2 14 14 18 92"
        head="M4 74 L18 94 L32 76"
      />
      <p className="raw-note raw-at" style={at(212, 12)}>
        {c3.label}
      </p>
      <Arrow
        x={180}
        y={72}
        w={7}
        h={9}
        d="M96 86 C44 98 10 70 18 6"
        head="M4 24 L18 4 L32 22"
      />
      <p className="raw-note raw-at" style={at(188, 78)}>
        {c2.label}
      </p>
    </div>
  );
}

function DesktopSky() {
  return (
    <div className="raw-sky" aria-hidden>
      <div className="raw-sky-fade" />
    </div>
  );
}

function DesktopFinale() {
  return (
    <div className="raw-finale relative z-20 flex flex-col lg:flex-row items-center justify-start shrink-0 lg:h-full lg:gap-14 xl:gap-20 lg:pl-6 xl:pl-8 lg:pr-14 xl:pr-20">
      {/* Block 4 — Manifesto + CTA (paired with video) */}
      <div className="max-w-[440px] shrink-0 pointer-events-auto">
        <p className="raw-copy">
          Em um tempo em que os interiores se tornaram frios e replicados em
          série.{" "}
          <span className="raw-ink">
            Acreditamos na arte original como ponto de virada — onde curadoria,
            arquitetura e sensibilidade se encontram para criar ambientes
            irrepetíveis.
          </span>
        </p>
        <p
          className="raw-note"
          style={{ rotate: "8deg", marginTop: "1.25rem", display: "inline-block" }}
        >
          Consultoria para projetos
        </p>
        <div>
          <Link href="/acervo" className="raw-pill">
            Conhecer o acervo
          </Link>
        </div>
      </div>
      {/* Block 5 — Vertical RAW video only */}
      <VideoPlayer className="raw-video-sky shrink-0 lg:h-[70vh] lg:w-auto aspect-[9/16] max-h-[600px]" />
    </div>
  );
}

export default function RawStoryScroll() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const getScrollDistance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth);

          const cards = Array.from(
            track.querySelectorAll<HTMLElement>(".raw-card"),
          );
          let centres: number[] = [];
          let depths: number[] = [];

          const measureCards = () => {
            centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
            depths = cards.map((c) => Number(c.dataset.depth) || 0);
          };

          const applyDrift = () => {
            const x = Number(gsap.getProperty(track, "x")) || 0;
            const viewW = window.innerWidth;
            for (let i = 0; i < cards.length; i += 1) {
              cards[i].style.setProperty(
                "--px",
                `${drift(centres[i], x, viewW, depths[i]).toFixed(1)}px`,
              );
            }
          };

          measureCards();

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () =>
                `+=${getScrollDistance() + window.innerHeight * 0.35}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.8,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: () => {
                // Entire scroll stays pure white; Navbar stays black
                // via mix-blend-difference — no finale theme flip.
                applyDrift();
              },
            },
          });

          tl.to(track, {
            x: () => -getScrollDistance(),
            ease: "none",
            duration: 0.88,
          });

          // Brief hold on Block 5 (RAW video) before unpinning
          tl.to({}, { duration: 0.12 });

          const refresh = () => {
            measureCards();
            ScrollTrigger.refresh();
          };

          const ro = new ResizeObserver(refresh);
          ro.observe(track);
          ro.observe(section);

          void document.fonts?.ready.then(refresh);

          const imgs = Array.from(track.querySelectorAll("img"));
          for (const img of imgs) {
            if (!img.complete) {
              img.addEventListener("load", refresh, { once: true });
            }
          }

          // Settle layout once after first paint
          requestAnimationFrame(refresh);

          return () => {
            ro.disconnect();
            for (const img of imgs) img.removeEventListener("load", refresh);
            gsap.set(track, { clearProps: "x" });
            for (const card of cards) card.style.removeProperty("--px");
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className={`raw-story relative w-full ${caveat.variable}`}
      style={{ ["--h" as string]: "100svh" }}
    >
      <style>{CSS}</style>

      <div className="raw-story-desktop raw-desktop lg:h-screen lg:overflow-hidden">
        <div ref={trackRef} className="raw-track">
          <DesktopSky />
          <div className="raw-paper">
            <DesktopPaper />
          </div>
          <DesktopFinale />
        </div>
      </div>

      <MobileStory handClass={caveat.className} />
    </section>
  );
}
