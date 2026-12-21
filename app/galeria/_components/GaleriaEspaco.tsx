"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ROOMS = [
  {
    src: "/assets/galeria-1.jpeg",
    alt: "Visitante diante de uma parede de salão com pinturas geométricas e abstratas do piso ao teto, escultura escura sobre mesa de mármore em primeiro plano",
    caption: "Parede de salão, pintura e escultura lado a lado",
    span: "col-span-2 md:col-span-5",
    offset: "",
    depth: -6,
  },
  {
    src: "/assets/galeria-3.jpeg",
    alt: "Estar da galeria com sofá em linho cru e mesa de travertino sob telas coloridas, uma pessoa passa em movimento",
    caption: "O estar, linho e travertino sob as telas",
    span: "col-span-1 md:col-span-4",
    offset: "md:mt-40",
    depth: 10,
  },
  {
    src: "/assets/galeria-5.jpeg",
    alt: "Obras em papel com molduras de madeira clara ao lado de pinturas em pontos coloridos, poltrona em linho e costela-de-adão",
    caption: "Obras em papel com molduras em madeira clara",
    span: "col-span-1 mt-16 md:col-span-3 md:mt-20",
    offset: "",
    depth: -14,
  },
] as const;

const EASE = "power3.out";

export default function GaleriaEspaco() {
  const rootRef = useRef<HTMLElement>(null);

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
            stagger: 0.09,
            scrollTrigger: { trigger: "[data-intro]", start: "top 80%" },
          },
        );

        gsap.utils.toArray<HTMLElement>("[data-room]").forEach((room) => {
          const media = room.querySelector("[data-room-media]");

          gsap.fromTo(
            room,
            { opacity: 0, y: 48 },
            {
              opacity: 1,
              y: 0,
              duration: 1.1,
              ease: EASE,
              scrollTrigger: { trigger: room, start: "top 88%" },
            },
          );

          gsap.fromTo(
            media,
            { scale: 1.12 },
            {
              scale: 1.02,
              ease: "none",
              scrollTrigger: {
                trigger: room,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      });

      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
          gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((layer) => {
            const depth = Number(layer.dataset.depth);
            gsap.fromTo(
              layer,
              { yPercent: depth, y: 0 },
              {
                yPercent: -depth,
                y: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: "[data-hang]",
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        },
      );

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby="galeria-espaco-title"
      className="relative w-full bg-[#F4F3EF] py-24 text-[#161513] md:py-28"
    >
      <div className="g-wrap">
        <div className="flex w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-[#C8C4BA] pt-5 font-tight text-[11px] uppercase tracking-[0.18em] text-[#161513]/55">
          <span>
            <span className="tabular-nums text-[#161513]">02</span>
            <span className="mx-3 inline-block h-px w-6 translate-y-[-3px] bg-[#C8C4BA]" />
            O espaço
          </span>
          <span>Rua José do Patrocínio, 558 · Zona 04</span>
        </div>

        <div
          data-intro
          className="mt-14 grid grid-cols-1 gap-y-8 md:mt-20 md:grid-cols-12 md:items-end md:gap-x-6"
        >
          <h2
            id="galeria-espaco-title"
            data-reveal
            className="font-instrument-serif text-[clamp(2.5rem,5vw,4.75rem)] font-normal leading-[1.02] tracking-[-0.03em] text-balance md:col-span-7"
          >
            Paredes inteiras para olhar com calma.
          </h2>

          <div className="md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
            <p
              data-reveal
              className="max-w-[44ch] font-tight text-[16px] leading-[1.6] tracking-[-0.01em] text-[#161513]/75 text-pretty md:text-[17px]"
            >
              Em Maringá, a RAW ocupa uma sala de paredes brancas texturizadas,
              piso de cimento e um estar em linho e travertino. As obras ficam
              penduradas como numa casa, ao lado de um sofá e de uma mesa, para
              que cada peça seja vista na escala em que vai viver.
            </p>
            <Link
              data-reveal
              href="/contato"
              className="group mt-7 inline-flex min-h-11 items-center gap-3 font-tight text-[14px] font-medium tracking-[-0.01em] text-[#161513]"
            >
              <span className="border-b border-[#C8C4BA] pb-1 transition-colors duration-300 group-hover:border-[#161513]">
                Agendar visita
              </span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 ease-out group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </div>

        <div
          data-hang
          className="mt-16 grid grid-cols-2 items-start gap-x-4 gap-y-10 md:mt-24 md:grid-cols-12 md:gap-x-6"
        >
          {ROOMS.map((room) => (
            <div
              key={room.src}
              data-depth={room.depth}
              className={`${room.span} ${room.offset} will-change-transform`}
            >
              <figure data-room>
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EAE8E1]">
                  <div
                    data-room-media
                    className="absolute inset-0 will-change-transform"
                  >
                    <Image
                      src={room.src}
                      alt={room.alt}
                      fill
                      sizes="(min-width: 768px) 40vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-3 border-t border-[#C8C4BA] pt-3 font-tight text-[12px] leading-snug tracking-[-0.01em] text-[#161513]/60">
                  {room.caption}
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
