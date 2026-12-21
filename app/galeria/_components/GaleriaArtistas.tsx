"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ARTWORKS, type Artwork } from "@/app/acervo/prints-data";
import { parseCm } from "./artwork-dimensions";
import { HeroButton } from "./HeroButton";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Width of the wall in real centimetres. Every artist hangs on the same scale. */
const WALL_CM = 240;
const WALL_ASPECT = 8 / 5;
const GAP_CM = 12;
const SET_GAP_CM = 3;

type Piece = { src: string; w: number; h: number };
type HungWork = Artwork & { w: number; h: number; pieces: Piece[] };
type ArtistGroup = { name: string; techniques: string[]; works: HungWork[] };

function hang(work: Artwork): HungWork {
  const { w, h } = parseCm(work.dimensions);
  const pieces = work.images.map((src) => ({ src, w, h }));
  if (pieces.length === 1) return { ...work, w, h, pieces };

  const cols = Math.ceil(Math.sqrt(pieces.length));
  const rows = Math.ceil(pieces.length / cols);
  return {
    ...work,
    w: cols * w + (cols - 1) * SET_GAP_CM,
    h: rows * h + (rows - 1) * SET_GAP_CM,
    pieces,
  };
}

const ARTISTS: ArtistGroup[] = ARTWORKS.reduce<ArtistGroup[]>((groups, work) => {
  const hung = hang(work);
  const existing = groups.find((group) => group.name === work.artist);
  if (existing) {
    existing.works.push(hung);
    if (!existing.techniques.includes(work.technique)) {
      existing.techniques.push(work.technique);
    }
    return groups;
  }
  return [
    ...groups,
    { name: work.artist, techniques: [work.technique], works: [hung] },
  ];
}, []);

const pct = (cm: number) => `${(cm / WALL_CM) * 100}%`;
const cqw = (cm: number) => `${(cm / WALL_CM) * 100}cqw`;

function WorkOnWall({ work }: { work: HungWork }) {
  const cols = Math.ceil(Math.sqrt(work.pieces.length));

  return (
    <div
      className="grid shrink-0"
      style={{
        width: pct(work.w),
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gap: cqw(SET_GAP_CM),
      }}
    >
      {work.pieces.map((piece, index) => (
        <div
          key={piece.src}
          data-piece
          className="relative w-full bg-[#DAD7CE] shadow-[0_1px_1px_rgba(22,21,19,0.10),0_14px_22px_-14px_rgba(22,21,19,0.45)]"
          style={{ aspectRatio: `${piece.w} / ${piece.h}` }}
        >
          <Image
            src={piece.src}
            alt={
              work.pieces.length > 1
                ? `${work.title}, peça ${index + 1} de ${work.pieces.length}, ${work.artist}`
                : `${work.title}, ${work.artist}`
            }
            fill
            sizes="(min-width: 768px) 18vw, 30vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

const EASE = "power3.out";

export default function GaleriaArtistas() {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const hasSwitched = useRef(false);
  const [active, setActive] = useState(0);

  const totalWorks = ARTWORKS.length;
  const artist = ARTISTS[active];

  useLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;

    const place = () => {
      const row = list.children[active] as HTMLElement | undefined;
      if (!row) return;
      gsap.to(indicator, {
        y: row.offsetTop,
        height: row.offsetHeight,
        duration: hasSwitched.current ? 0.55 : 0,
        ease: EASE,
        overwrite: true,
      });
    };

    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-reveal]",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: EASE,
            stagger: 0.08,
            scrollTrigger: { trigger: "[data-intro]", start: "top 80%" },
          },
        );

        gsap.fromTo(
          "[data-wall]",
          { clipPath: "inset(0% 0% 100% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power4.out",
            scrollTrigger: { trigger: "[data-wall]", start: "top 82%" },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      if (!hasSwitched.current) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-hang-active] [data-piece]",
          { clipPath: "inset(0% 0% 100% 0%)", y: -10 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 0.75,
            ease: "power4.out",
            stagger: 0.06,
            overwrite: true,
          },
        );
        gsap.fromTo(
          "[data-label]",
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: EASE,
            stagger: 0.05,
            overwrite: true,
          },
        );
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [active], revertOnUpdate: true },
  );

  const select = (index: number) => {
    if (index === active) return;
    hasSwitched.current = true;
    setActive(index);
  };

  return (
    <section
      ref={rootRef}
      aria-labelledby="galeria-artistas-title"
      className="relative w-full bg-[#F4F3EF] py-24 text-[#161513] md:py-28"
    >
      <div className="g-wrap">
        <div className="flex w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-[#C8C4BA] pt-5 font-tight text-[11px] uppercase tracking-[0.18em] text-[#161513]/55">
          <span>
            <span className="tabular-nums text-[#161513]">03</span>
            <span className="mx-3 inline-block h-px w-6 translate-y-[-3px] bg-[#C8C4BA]" />
            Artistas
          </span>
          <span>
            {ARTISTS.length} artistas · {totalWorks} obras no acervo
          </span>
        </div>

        <div
          data-intro
          className="mt-14 grid grid-cols-1 gap-y-8 md:mt-20 md:grid-cols-12 md:items-end md:gap-x-6"
        >
          <h2
            id="galeria-artistas-title"
            data-reveal
            className="font-instrument-serif text-[clamp(2.5rem,5vw,4.75rem)] font-normal leading-[1.02] tracking-[-0.03em] text-balance md:col-span-7"
          >
            Quem está hoje nas paredes da RAW.
          </h2>
          <p
            data-reveal
            className="max-w-[44ch] font-tight text-[16px] leading-[1.6] tracking-[-0.01em] text-[#161513]/75 text-pretty md:col-span-5 md:col-start-8 md:text-[17px] lg:col-span-4 lg:col-start-9"
          >
            Colagem, aquarela, acrílica com carga mineral e assemblagem. Cada
            artista aparece com as obras disponíveis, penduradas na mesma
            escala, para que a diferença de tamanho entre elas se veja como na
            sala.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-y-10 md:mt-24 md:grid-cols-12 md:gap-x-6">
          <div className="md:order-2 md:col-span-7 md:col-start-6">
            <div
              id="galeria-artistas-parede"
              data-wall
              role="region"
              aria-live="polite"
              aria-label={`Obras de ${artist.name}`}
              className="relative w-full overflow-hidden bg-[#EAE8E1]"
              style={{ aspectRatio: WALL_ASPECT, containerType: "inline-size" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(255,255,255,0.65),transparent_70%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[#161513]/[0.06]"
              />

              {ARTISTS.map((group, index) => (
                <div
                  key={group.name}
                  data-hang-active={index === active ? "" : undefined}
                  aria-hidden={index !== active}
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                    index === active ? "opacity-100" : "invisible opacity-0"
                  }`}
                  style={{ gap: cqw(GAP_CM) }}
                >
                  {group.works.map((work) => (
                    <WorkOnWall key={work.id} work={work} />
                  ))}
                </div>
              ))}

              <span className="absolute bottom-3 left-4 font-tight text-[10px] uppercase tracking-[0.18em] text-[#161513]/45 md:bottom-4 md:left-5">
                Parede de{" "}
                {(WALL_CM / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })} m
                · obras em escala
              </span>
            </div>

            <ul className="mt-4 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {artist.works.map((work) => (
                <li
                  key={work.id}
                  data-label
                  className="flex items-baseline justify-between gap-4 border-t border-[#C8C4BA] py-2.5 font-tight text-[12px] leading-snug tracking-[-0.01em]"
                >
                  <span className="text-[#161513]">{work.title}</span>
                  <span className="shrink-0 text-right text-[#161513]/55">
                    {work.technique} · {work.dimensions}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:order-1 md:col-span-5">
            <div className="relative">
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-10 w-[2px] bg-[#161513]"
              />
              <ul ref={listRef}>
              {ARTISTS.map((group, index) => {
                const isActive = index === active;
                return (
                  <li key={group.name} className="border-b border-[#C8C4BA] first:border-t">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      aria-controls="galeria-artistas-parede"
                      onClick={() => select(index)}
                      onFocus={() => select(index)}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") select(index);
                      }}
                      className="group flex min-h-14 w-full cursor-pointer items-baseline justify-between gap-4 py-4 pl-5 text-left md:py-5"
                    >
                      <span
                        className={`font-instrument-serif text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.05] tracking-[-0.02em] transition-[color,transform] duration-500 ease-out ${
                          isActive
                            ? "translate-x-1 text-[#161513]"
                            : "text-[#161513]/35 group-hover:text-[#161513]/70"
                        }`}
                      >
                        {group.name}
                      </span>
                      <span
                        className={`shrink-0 text-right font-tight text-[11px] uppercase leading-[1.5] tracking-[0.14em] transition-colors duration-500 ${
                          isActive ? "text-[#161513]/70" : "text-[#161513]/35"
                        }`}
                      >
                        <span className="hidden sm:inline">
                          {group.techniques.join(" · ")}
                          <span className="mx-2">/</span>
                        </span>
                        {group.works.length}{" "}
                        {group.works.length === 1 ? "obra" : "obras"}
                      </span>
                    </button>
                  </li>
                );
              })}
              </ul>
            </div>

            <div className="mt-10">
              <HeroButton href="/acervo" variant="secondary">
                Explorar o acervo
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </HeroButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
