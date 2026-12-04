"use client";

import { Fragment, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const MANIFESTO =
  "A RAW Galeria de Arte nasce como a primeira galeria de Maringá, estabelecendo um novo padrão para o mercado cultural da região. Projetada para ser um hub estratégico de conexões, a galeria transcende o conceito tradicional de espaço expositivo para se tornar um ambiente de curadoria e experiências imersivas.";

const WORDS = MANIFESTO.split(" ");

export default function Manifesto() {
  const rootRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const copy = copyRef.current;
      const words = copy?.querySelectorAll<HTMLSpanElement>("[data-word]");
      if (!copy || !words?.length) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        gsap.set(words, { filter: "blur(0px)", opacity: 1 });
        return;
      }

      gsap.to(words, {
        filter: "blur(0px)",
        opacity: 1,
        duration: 0.8,
        ease: "none",
        stagger: 0.08,
        scrollTrigger: {
          trigger: copy,
          start: "top 80%",
          end: "center center",
          scrub: true,
        },
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-screen w-full flex-col items-center justify-center bg-black py-32 text-center text-white"
    >
      <p
        ref={copyRef}
        className="px-8 font-normal leading-tight tracking-tight text-white text-3xl md:px-24 md:text-5xl lg:px-48 lg:text-6xl"
      >
        {WORDS.map((word, index) => (
          <Fragment key={`${word}-${index}`}>
            <span
              data-word
              className="inline-block"
              style={{ filter: "blur(12px)", opacity: 0.2 }}
            >
              {word}
            </span>
            {index < WORDS.length - 1 ? " " : null}
          </Fragment>
        ))}
      </p>
    </section>
  );
}
