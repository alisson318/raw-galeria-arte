"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type GallerySlide = {
  title: string;
  description: string;
  cta: string;
  href: string;
  image: string;
};

const slides: GallerySlide[] = [
  {
    title: "Ela dá alma, identidade e um novo significado ao ambiente.",
    description:
      "Acreditamos que uma obra vai muito além da contemplação; ela é a essência do lugar em que vivemos. Na Raw Galeria de Arte, criamos um refúgio intimista em Maringá para que você sinta como a peça certa dialoga com o espaço ao seu redor, elevando a sua forma de morar e conviver.",
    cta: "SOBRE A GALERIA",
    href: "#inicio",
    image: "/assets/story-1.jpeg",
  },
  {
    title: "Curadoria que transcende fronteiras e impacta.",
    description:
      "Nosso acervo reúne a força de talentos consagrados e novas vozes da arte contemporânea brasileira. Cada peça é rigorosamente selecionada por sua originalidade e técnica, garantindo que você encontre obras que realmente preencham o olhar e despertem emoções.",
    cta: "EXPLORAR OBRAS",
    href: "#acervo",
    image: "/assets/story-2.jpeg",
  },
  {
    title: "A peça única para projetos que exigem personalidade.",
    description:
      "Somos o hub ideal para colecionadores, arquitetos e designers de interiores. Oferecemos curadoria especializada para conectar a obra perfeita ao seu projeto, levando sofisticação, exclusividade e muita identidade para ambientes residenciais e corporativos.",
    cta: "FALE COM A CURADORIA",
    href: "/contato",
    image: "/assets/story-3.jpeg",
  },
];

export default function HorizontalGallery() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: () => `${Math.round(window.innerHeight * 0.4)}px top`,
          end: "bottom bottom",
          scrub: 1.5,
          snap: {
            snapTo: "labels",
            duration: { min: 0.3, max: 0.6 },
            delay: 0.05,
            ease: "power1.inOut",
          },
          invalidateOnRefresh: true,
        },
      });

      // 1. Initial lock on the first slide
      tl.addLabel("slide0");
      tl.to({}, { duration: 0.5 });

      // 2. Dynamically create movements and locks for remaining slides
      slides.forEach((_, index) => {
        if (index === 0) return;

        tl.to(track, {
          x: () => -(window.innerWidth * index),
          ease: "none",
          duration: 1,
        });

        tl.addLabel(`slide${index}`);
        tl.to({}, { duration: 0.5 });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative z-10 h-[640vh] w-full bg-black text-white"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div ref={trackRef} className="flex h-full will-change-transform">
          {slides.map((slide) => (
            <article
              key={slide.title}
              className="flex h-screen w-screen shrink-0 flex-col md:flex-row"
            >
              <div className="flex h-full w-full flex-col justify-center px-8 md:w-1/2 md:px-16 lg:px-24">
                <div className="w-full max-w-xl">
                  <h2 className="mb-6 font-serif text-3xl leading-[1.2] tracking-tight text-white lg:text-4xl xl:text-5xl">
                    {slide.title}
                  </h2>

                  <p className="mb-10 text-base font-light leading-relaxed text-zinc-400 lg:text-lg xl:text-xl">
                    {slide.description}
                  </p>

                  <Link
                    href={slide.href}
                    className="group inline-flex w-fit items-center gap-2 text-xs font-light uppercase tracking-[0.28em] text-white underline underline-offset-8 transition-opacity hover:opacity-70"
                  >
                    {slide.cta}
                    <span
                      aria-hidden
                      className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </div>

              <div className="relative m-0 h-full w-full p-0 md:w-1/2">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="h-full w-full object-cover"
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
