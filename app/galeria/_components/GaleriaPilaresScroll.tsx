"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Pillar = {
  id: string;
  index: string;
  title: string;
  image: string;
  imageAlt: string;
  caption: string;
};

const PILLARS: Pillar[] = [
  {
    id: "espaco",
    index: "01 · MARINGÁ, PR",
    title: "O ESPAÇO",
    image: "/assets/story-1.webp",
    imageAlt: "Espaço físico da RAW Galeria de Arte em Maringá com obras contemporâneas",
    caption:
      "Um refúgio em Maringá feito para desacelerar o olhar. Luz natural, conforto e distância certa para conviver com cada obra sem pressa.",
  },
  {
    id: "curadoria",
    index: "02 · OBRAS AUTORAIS",
    title: "CURADORIA",
    image: "/assets/galeria-1.webp",
    imageAlt: "Curadoria de obras autorais contemporâneas na RAW Galeria de Arte",
    caption:
      "Artistas contemporâneos brasileiros escolhidos pelo rigor e pela presença. Peças únicas, originais e acompanhadas de certificado de autenticidade.",
  },
  {
    id: "arquitetura",
    index: "03 · PROJETOS E INTERIORES",
    title: "ARQUITETURA",
    image: "/assets/galeria-4.webp",
    imageAlt: "Obras contemporâneas integradas à arquitetura e interiores na RAW Galeria",
    caption:
      "Acompanhamento de perto com arquitetos e clientes, da escolha no acervo até o posicionamento final da obra no ambiente.",
  },
  {
    id: "encontros",
    index: "04 · EXPOSIÇÕES E EVENTOS",
    title: "ENCONTROS",
    image: "/assets/aa.webp",
    imageAlt: "Registro de exposição e encontros na RAW Galeria de Arte",
    caption:
      "Vernissages, conversas abertas e trocas reais entre quem cria e quem coleciona, mantendo a arte contemporânea viva na cidade.",
  },
];

export default function GaleriaPilaresScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - viewport.clientWidth);
        const getHoldDistance = () => Math.round(window.innerHeight * 0.35);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getScrollDistance() + getHoldDistance() * 2}`,
            pin: true,
            scrub: 0.85,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to({}, { duration: 0.12 })
          .to(track, {
            x: () => -getScrollDistance(),
            ease: "none",
            duration: 0.76,
          })
          .to({}, { duration: 0.12 });
      }, section);

      const rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      return () => {
        cancelAnimationFrame(rafId);
        ctx.revert();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="galeria-pilares-title"
      data-nav-tone="light"
      className="relative h-lvh w-full overflow-hidden border-y border-[#1A1816]/15 bg-[#F4F3EF] text-[#1A1816] md:min-h-[38rem]"
    >
      <div
        ref={viewportRef}
        className="h-full w-full overflow-hidden motion-reduce:overflow-x-auto motion-reduce:snap-x motion-reduce:snap-mandatory"
      >
        <div
          ref={trackRef}
          className="flex h-full w-max items-stretch"
        >
          {/* Coluna 0 — Abertura */}
          <article className="h-full w-[86vw] shrink-0 border-r border-[#1A1816]/15 bg-[#1A1816]/[0.025] sm:w-[68vw] md:w-[38vw] lg:w-[34vw] xl:w-[32vw]">
            <div className="flex h-svh flex-col justify-between px-6 pt-20 pb-4 md:h-full md:px-10 md:pt-28 md:pb-12">
              <div className="shrink-0">
                <span
                  aria-hidden="true"
                  className="mb-5 block h-[2px] w-10 bg-[#9E5A3C]"
                />
                <p className="font-tight text-[11px] uppercase tracking-[0.18em] text-[#1A1816]/55">
                  RAW · Pilares da Galeria
                </p>
              </div>

              <div className="my-4 md:my-0">
                <h2
                  id="galeria-pilares-title"
                  className="font-instrument-serif text-[clamp(2.5rem,4.5vw,4.35rem)] font-normal leading-[0.98] tracking-[-0.03em] text-[#1A1816] text-balance"
                >
                  A RAW por dentro.
                </h2>
                <p className="mt-5 max-w-[34ch] font-tight text-[15px] leading-[1.6] tracking-[-0.01em] text-[#1A1816]/75 text-pretty md:mt-6 md:text-[16px]">
                  Um espaço vivo em Maringá que aproxima artistas contemporâneos
                  brasileiros, colecionadores e projetos de arquitetura. Percorra
                  os pilares que sustentam cada escolha da galeria.
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between border-t border-[#1A1816]/15 pt-4 font-tight text-[11px] uppercase tracking-[0.18em] text-[#1A1816]/50">
                <span>Role para percorrer</span>
                <span aria-hidden="true">01 — 04 →</span>
              </div>
            </div>
          </article>

          {/* Colunas 01 a 04 — Pilares */}
          {PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="group h-full w-[86vw] shrink-0 border-r border-[#1A1816]/15 bg-[#F4F3EF] last:border-r-0 sm:w-[68vw] md:w-[44vw] lg:w-[38vw] xl:w-[35vw]"
            >
              <div className="flex h-svh flex-col justify-between px-6 pt-20 pb-4 md:h-full md:px-10 md:pt-28 md:pb-12">
                <div className="shrink-0">
                  <span
                    aria-hidden="true"
                    className="mb-4 block h-[2px] w-8 bg-[#9E5A3C]/80 transition-all duration-500 group-hover:w-12 group-hover:bg-[#9E5A3C]"
                  />
                  <p className="font-tight text-[11px] uppercase tracking-[0.18em] text-[#1A1816]/55 tabular-nums">
                    {pillar.index}
                  </p>
                  <h3 className="mt-2 font-instrument-serif text-[clamp(1.85rem,2.6vw,2.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#1A1816]">
                    {pillar.title}
                  </h3>
                </div>

                <figure className="relative my-4 min-h-0 w-full flex-1 overflow-hidden bg-[#EDE7DE] md:my-7 md:min-h-[240px]">
                  <Image
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    fill
                    sizes="(min-width: 1280px) 35vw, (min-width: 768px) 44vw, 86vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </figure>

                <p className="shrink-0 border-t border-[#1A1816]/15 pt-4 font-tight text-[14px] leading-[1.58] tracking-[-0.01em] text-[#1A1816]/75 text-pretty md:text-[15px]">
                  {pillar.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}