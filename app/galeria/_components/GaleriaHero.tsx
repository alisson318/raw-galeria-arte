"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const REDUCED = "(prefers-reduced-motion: reduce)";
const EXPAND = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

export default function GaleriaHero() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);

      if (!window.matchMedia(REDUCED).matches) {
        gsap
          .timeline({ defaults: { ease: "expo.out" }, delay: 0.1 })
          .fromTo(q(".g-hero__eyebrow"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 0)
          .fromTo(q(".g-hero__rail"), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, 0.05)
          .fromTo(q(".g-hero__line"), { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.35)
          .fromTo(
            q(".g-hero__photo"),
            { clipPath: "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1 },
            0.6,
          )
          .fromTo(q(".g-hero__glow"), { opacity: 1 }, { opacity: 0, duration: 1.6, ease: "power2.out" }, 0.75)
          .fromTo(q(".g-hero__sub"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0.85)
          .fromTo(q(".g-hero__actions"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 1)
          .fromTo(q(".g-hero__label span"), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out" }, 1.4);
      }
      section.dataset.intro = "done";

      const mm = gsap.matchMedia();
      mm.add(EXPAND, () => {
        const slot = q(".g-hero__slot")[0];
        const frame = q(".g-hero__frame")[0];
        if (!slot || !frame) return;

        const slotBox = () => {
          const outer = section.getBoundingClientRect();
          const inner = slot.getBoundingClientRect();
          return { top: inner.top - outer.top, left: inner.left - outer.left, width: inner.width, height: inner.height };
        };

        gsap.set(slot, { position: "static" });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=70%",
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            frame,
            {
              top: () => slotBox().top,
              left: () => slotBox().left,
              width: () => slotBox().width,
              height: () => slotBox().height,
            },
            {
              top: 0,
              left: 0,
              width: () => section.clientWidth,
              height: () => section.clientHeight,
              duration: 1,
              ease: "power2.inOut",
            },
            0,
          )
          .to(q(".g-hero__copy"), { opacity: 0, y: -40, duration: 0.5, ease: "power1.in" }, 0)
          .to(q(".g-hero__label"), { opacity: 0, duration: 0.25 }, 0)
          .to(q(".g-hero__rail"), { opacity: 0, duration: 0.25 }, 0)
          .to({}, { duration: 0.15 });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="g-hero" data-intro="pending" aria-labelledby="galeria-hero-title">
      <div className="g-wrap g-hero__grid">
        <div className="g-hero__copy">
          <p className="g-meta g-hero__eyebrow">A Galeria · Maringá, PR</p>
          <div className="g-hero__body">
            <h1 id="galeria-hero-title" className="g-hero__title">
              <span className="g-hero__mask">
                <span className="g-hero__line">
                  Uma obra <em>original</em>
                </span>
              </span>
              <span className="g-hero__mask">
                <span className="g-hero__line">muda o ar da sala.</span>
              </span>
            </h1>
            <p className="g-hero__sub">
              Fundada pela artista Jamile Elias, a RAW reúne nomes consagrados e novas vozes da arte contemporânea
              brasileira, com curadoria sob medida para arquitetos, designers de interiores e colecionadores.
            </p>
            <div className="g-hero__actions">
              <Link href="/acervo" className="g-btn">
                Explorar o acervo
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </Link>
              <a href="#contato" className="g-link">
                Agendar uma visita
              </a>
            </div>
          </div>
        </div>

        <figure className="g-hero__figure">
          <div className="g-hero__slot">
            <div className="g-hero__frame">
              <span className="g-hero__rail" aria-hidden="true" />
              <div className="g-hero__photo">
                <Image
                  src="/assets/galeria-2.jpeg"
                  alt="Corredor da RAW com pinturas abstratas nas paredes, cerâmicas sobre uma base de vidro e trilho de luz no teto"
                  fill
                  sizes="(min-width: 1024px) 100vw, (min-width: 640px) 72vw, 100vw"
                  loading="eager"
                  fetchPriority="high"
                />
                <span className="g-hero__glow" aria-hidden="true" />
              </div>
            </div>
          </div>
          <figcaption className="g-meta g-hero__label">
            <span>Vista da sala principal</span>
            <span>Rua José do Patrocínio, 558</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
