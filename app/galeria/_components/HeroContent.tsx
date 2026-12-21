"use client";

import type { RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { HeroButton } from "./HeroButton";

/** ease-out-cubic */
const EASE_OUT = [0.215, 0.61, 0.355, 1] as const;

type HeroContentProps = {
  onExplore: () => void;
  exploreButtonRef?: RefObject<HTMLButtonElement | null>;
};

export const HeroContent = ({
  onExplore,
  exploreButtonRef,
}: HeroContentProps) => {
  const reduceMotion = useReducedMotion();

  const reveal = (delay: number) =>
    reduceMotion
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 14, filter: "blur(4px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: {
            type: "tween" as const,
            duration: 0.45,
            ease: EASE_OUT,
            delay,
          },
        };

  return (
    <div className="pointer-events-none relative z-20 flex w-full max-w-[378px] flex-col items-center gap-[34px] md:max-w-[520px] md:gap-[44px] xl:max-w-[560px] xl:gap-8">
      {/* Soft warm-paper veil so tunnel lines don’t fight the type */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[360px] -translate-x-1/2 -translate-y-1/2 bg-[#F4F3EF] blur-[36px] md:h-[497px] md:w-[591px] md:blur-[56px] xl:h-[364px] xl:w-[433px] xl:blur-[41px]"
      />

      <div className="relative flex w-full flex-col items-center gap-[34px] md:gap-[44px] xl:gap-8">
        <div className="flex w-full flex-col items-center gap-[17px] md:gap-[22px] xl:gap-4">
          <motion.h1
            {...reveal(0.12)}
            className="w-full max-w-[378px] text-center font-instrument-serif font-normal text-[clamp(2.125rem,6.5vw+0.85rem,4.25rem)] leading-[1.1] tracking-[-0.03em] text-[#161513] text-balance md:max-w-[520px] xl:max-w-[560px]"
          >
            Uma obra original
            <br />
            muda o ar da sala.
          </motion.h1>

          <motion.p
            {...reveal(0.22)}
            className="w-full max-w-[338px] text-center font-tight text-[14px] leading-normal tracking-[-0.28px] text-[#161513]/65 text-pretty md:max-w-[438px] md:text-[18px] md:tracking-[-0.36px] xl:max-w-[360px] xl:text-[17px] xl:leading-[25.5px] xl:tracking-[-0.34px]"
          >
            Fundada por Jamile Elias, a RAW reúne artistas contemporâneos
            brasileiros com curadoria sob medida para arquitetos e
            colecionadores.
          </motion.p>
        </div>

        <motion.div
          {...reveal(0.32)}
          className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 sm:gap-[17px] md:gap-[22px] xl:gap-4"
        >
          <HeroButton
            ref={exploreButtonRef}
            variant="primary"
            aria-label="Explorar galeria"
            onClick={onExplore}
          >
            Explorar galeria
          </HeroButton>
          <HeroButton
            href="/contato"
            variant="secondary"
            aria-label="Agendar visita"
          >
            Agendar visita
          </HeroButton>
        </motion.div>
      </div>
    </div>
  );
};
