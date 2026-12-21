"use client";

import { Fragment, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const THESIS =
  "Um espaço se revela de perto. Na textura da tinta, no relevo da matéria, na escala de uma obra que existe de verdade.";

const THESIS_WORDS = THESIS.split(" ");

const PRINCIPLES = [
  {
    term: "Obra original",
    detail: "Peças únicas, com a marca da mão de quem as fez.",
  },
  {
    term: "Matéria",
    detail: "Relevo, pigmento e superfície que mudam com a luz do dia.",
  },
  {
    term: "Curadoria autoral",
    detail: "Seleção de Jamile Elias, artista visual e expógrafa.",
  },
] as const;

const ACIM_URL =
  "https://revista.acim.com.br/revista/45/artigo/488/com-arte-historia-e-autoria";

const EASE = "power3.out";

export default function GaleriaManifesto() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-thesis-word]",
          { opacity: 0.12 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.06,
            scrollTrigger: {
              trigger: "[data-thesis]",
              start: "top 82%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );

        gsap.fromTo(
          "[data-figure-frame]",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: "power4.out",
            scrollTrigger: { trigger: "[data-figure-frame]", start: "top 80%" },
          },
        );

        gsap.fromTo(
          "[data-figure-media]",
          { scale: 1.14, yPercent: -4 },
          {
            scale: 1.06,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-figure-frame]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );

        gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
          gsap.fromTo(
            group.querySelectorAll("[data-reveal]"),
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: EASE,
              stagger: 0.09,
              scrollTrigger: { trigger: group, start: "top 78%" },
            },
          );
        });

        gsap.fromTo(
          "[data-hairline]",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.1,
            ease: EASE,
            stagger: 0.12,
            scrollTrigger: { trigger: "[data-principles]", start: "top 82%" },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby="galeria-tese-title"
      className="relative w-full bg-[#F4F3EF] text-[#161513]"
    >
      <div className="g-wrap flex min-h-[100svh] flex-col pt-24 pb-12">
        <div className="flex w-full items-baseline justify-between border-t border-[#C8C4BA] pt-5 font-tight text-[11px] uppercase tracking-[0.18em] text-[#161513]/55">
          <span>
            <span className="tabular-nums text-[#161513]">01</span>
            <span className="mx-3 inline-block h-px w-6 translate-y-[-3px] bg-[#C8C4BA]" />
            Tese curatorial
          </span>
          <span>Maringá, PR</span>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <h2
            id="galeria-tese-title"
            data-thesis
            className="mx-auto max-w-4xl text-center font-instrument-serif text-[clamp(2.25rem,5.4vw,5.5rem)] font-normal leading-[1.02] tracking-[-0.03em] text-balance"
          >
            <span className="sr-only">{THESIS}</span>
            <span aria-hidden="true">
              {THESIS_WORDS.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <span data-thesis-word className="inline-block">
                    {word}
                  </span>
                  {index < THESIS_WORDS.length - 1 ? " " : null}
                </Fragment>
              ))}
            </span>
          </h2>
        </div>
      </div>

      <div className="flex min-h-[100svh] flex-col items-center justify-center py-24">
        <div className="g-wrap w-full">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-y-14 md:grid-cols-2 md:gap-x-14 lg:gap-x-20">
            <figure className="w-full">
              <div
                data-figure-frame
                className="relative aspect-[7/8] w-full max-h-[72vh] overflow-hidden bg-[#EAE8E1]"
              >
                <div data-figure-media className="absolute inset-0 will-change-transform">
                  <Image
                    src="/assets/galeria-6.jpeg"
                    alt="Relevo dourado de superfície rugosa ao lado de telas texturizadas em azul e vermelho, mesa de mármore e piso de cimento na RAW Galeria de Arte"
                    fill
                    sizes="(min-width: 768px) 36rem, 100vw"
                    className="object-cover object-[center_38%]"
                  />
                </div>
              </div>
              <figcaption className="mt-4 flex items-baseline justify-between gap-6 border-t border-[#C8C4BA] pt-3 font-tight text-[12px] leading-snug tracking-[-0.01em] text-[#161513]/60">
                <span>Relevo em ouro e telas texturizadas</span>
                <span className="shrink-0">Acervo RAW</span>
              </figcaption>
            </figure>

            <div data-reveal-group className="flex flex-col justify-center">
              <h3
                data-reveal
                className="font-instrument-serif text-[clamp(2.5rem,3.8vw,3.75rem)] font-normal leading-[1.06] tracking-[-0.02em] text-balance"
              >
                A primeira galeria de arte
                <br className="hidden lg:block" />{" "}
                contemporânea de Maringá.
              </h3>

              <p
                data-reveal
                className="mt-8 max-w-[46ch] font-tight text-[16px] leading-[1.6] tracking-[-0.01em] text-[#161513]/75 text-pretty md:text-[17px]"
              >
                A RAW une curadoria autoral e presença de vanguarda. Cada obra
                chega à parede pelo diálogo que abre com o lugar, com a luz e com
                quem vai conviver com ela todos os dias.
              </p>

              <p
                data-reveal
                className="mt-5 max-w-[46ch] font-tight text-[16px] leading-[1.6] tracking-[-0.01em] text-[#161513]/75 text-pretty md:text-[17px]"
              >
                Para arquitetos, designers de interiores e colecionadores, a
                galeria trabalha como extensão do projeto. Uma conversa sobre
                matéria, escala e permanência, conduzida diante da obra.
              </p>

              <dl data-principles className="mt-12 md:mt-14">
                {PRINCIPLES.map(({ term, detail }) => (
                  <div key={term} data-reveal className="relative py-5">
                    <span
                      data-hairline
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px origin-left bg-[#C8C4BA]"
                    />
                    <div className="grid grid-cols-1 gap-y-1 sm:grid-cols-[minmax(0,10rem)_1fr] sm:gap-x-6">
                      <dt className="font-tight text-[11px] uppercase leading-[1.9] tracking-[0.18em] text-[#161513]">
                        {term}
                      </dt>
                      <dd className="font-tight text-[15px] leading-[1.55] tracking-[-0.01em] text-[#161513]/65">
                        {detail}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="g-wrap flex min-h-[100svh] flex-col items-center justify-center py-24">
        <figure
          data-reveal-group
          className="mx-auto max-w-3xl text-center"
        >
          <blockquote data-reveal>
            <p className="font-instrument-serif text-[clamp(1.75rem,3.6vw,3.5rem)] italic leading-[1.1] tracking-[-0.02em] text-balance">
              <span aria-hidden="true" className="mr-1 text-[#161513]/35">
                “
              </span>
              As pessoas querem ver a obra de perto, observar a textura e a
              dimensão.
              <span aria-hidden="true" className="ml-1 text-[#161513]/35">
                ”
              </span>
            </p>
          </blockquote>
          <figcaption
            data-reveal
            className="mt-8 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 font-tight text-[12px] uppercase tracking-[0.16em] text-[#161513]/55"
          >
            <span className="text-[#161513]">Jamile Elias</span>
            <span>Fundadora</span>
            <a
              href={ACIM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="border-b border-[#C8C4BA] pb-0.5 transition-colors duration-300 hover:border-[#161513] hover:text-[#161513]"
            >
              Revista ACIM, out. 2026
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
