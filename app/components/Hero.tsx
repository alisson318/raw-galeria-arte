"use client";

import * as React from "react";
import gsap from "gsap";
import InkHeadline from "@/components/ui/ink-headline";
import HeroLineArtCanvas from "./HeroLineArtCanvas";
import RawLiquidCursor from "./RawLiquidCursor";

type HeroProps = {
  /**
   * When false, keep the illustration + typography in their pre-animation
   * state (unmounted). Flip to true the moment the splash black blot covers
   * the screen so the original inView soak entrances play under the fade.
   */
  reveal?: boolean;
};

export default function Hero({ reveal = true }: HeroProps) {
  const dividerRef = React.useRef<HTMLSpanElement | null>(null);
  const subtitleRef = React.useRef<HTMLParagraphElement | null>(null);
  const scrollCueRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!reveal) return;
    const divider = dividerRef.current;
    const subtitle = subtitleRef.current;
    const scrollCue = scrollCueRef.current;
    if (!divider || !subtitle || !scrollCue) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      gsap.set([divider, subtitle, scrollCue], { opacity: 1, y: 0 });
      return;
    }

    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const ready = document.fonts?.ready ?? Promise.resolve();
    void ready.then(() => {
      if (cancelled) return;
      tl = gsap.timeline();
      // Sync with InkHeadline ("RAW" + "GALERIA DE ARTE", 240ms word stagger),
      // entering right after "GALERIA DE ARTE" starts soaking in.
      tl.to(
        divider,
        { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" },
        0.65,
      )
        .to(
          subtitle,
          { opacity: 1, y: 0, duration: 0.85, ease: "power3.out" },
          0.8,
        )
        .to(
          scrollCue,
          { opacity: 1, y: 0, duration: 0.85, ease: "power3.out" },
          1.05,
        );
    });

    return () => {
      cancelled = true;
      tl?.kill();
    };
  }, [reveal]);

  return (
    <section
      id="inicio"
      className="relative left-0 ml-0 min-h-screen w-full max-w-full overflow-x-hidden overflow-y-hidden bg-[#000000]"
    >
      <RawLiquidCursor />
      {reveal ? (
        <HeroLineArtCanvas
          src="/assets/hero-faces.webp"
          alt="Obra em linhas brancas: rostos sobrepostos em perfil e de frente"
          className="absolute top-0 left-0 z-0 ml-0 h-[62%] w-full overflow-hidden pl-0 lg:h-full lg:w-[55%]"
          inkColor="#FFFFFF"
          once
          delay={0}
        />
      ) : null}

      <div className="absolute inset-x-4 bottom-16 z-10 flex flex-col items-end text-[#FFFFFF] sm:inset-x-6 sm:bottom-16 md:inset-x-auto md:top-1/2 md:right-[5%] md:bottom-auto md:-translate-y-1/2">
        {reveal ? (
          <>
            <InkHeadline
              as="h1"
              by="word"
              trigger="inView"
              once
              delay={0}
              inkColor="#FFFFFF"
              className="text-right font-light leading-none tracking-normal text-[clamp(3.25rem,15vw,12rem)] text-[#FFFFFF]"
            >
              RAW
            </InkHeadline>
            <InkHeadline
              as="p"
              by="word"
              trigger="inView"
              once
              delay={0}
              inkColor="#FFFFFF"
              className="text-right font-light uppercase leading-tight tracking-[0.26em] text-[clamp(0.875rem,3.4vw,1.25rem)] text-[#FFFFFF] sm:tracking-[0.4em]"
            >
              {"GALERIA\nDE\nARTE"}
            </InkHeadline>
            <div className="mt-4 flex flex-col items-end">
              <span
                ref={dividerRef}
                aria-hidden="true"
                className="block h-px w-full bg-white/20"
                style={{ opacity: 0, transform: "translateY(12px)" }}
              />
              <p
                ref={subtitleRef}
                className="pt-3 text-right text-[11px] font-light uppercase tracking-[0.2em] text-white/70 sm:text-xs sm:tracking-[0.28em]"
                style={{ opacity: 0, transform: "translateY(12px)" }}
              >
                Maringá · Arte Contemporânea
              </p>
            </div>
          </>
        ) : null}
      </div>

      {reveal ? (
        <div
          ref={scrollCueRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-4 z-10 flex items-center gap-3 text-white/65 sm:bottom-7 sm:left-6 md:bottom-8 md:left-8"
          style={{ opacity: 0, transform: "translateY(12px)" }}
        >
          <span className="h-px w-8 bg-white/40 sm:w-10" />
          <span className="text-[11px] font-light uppercase tracking-[0.24em]">
            Role para entrar
          </span>
        </div>
      ) : null}
    </section>
  );
}
