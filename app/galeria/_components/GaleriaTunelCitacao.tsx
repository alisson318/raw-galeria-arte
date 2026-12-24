"use client";

import { motion, useReducedMotion } from "motion/react";
import { ARTWORKS } from "@/app/acervo/prints-data";
import { HeroButton } from "@/app/galeria/_components/HeroButton";
import { KaleidoTunnel } from "@/components/ui/KaleidoTunnel";

/** ease-out-cubic — mesma curva da Hero de /galeria */
const EASE_OUT = [0.215, 0.61, 0.355, 1] as const;

/** Todas as 14 imagens reais disponíveis no acervo RAW */
const TUNNEL_ARTWORKS: string[] = ARTWORKS.flatMap((artwork) => artwork.images);

export default function GaleriaTunelCitacao() {
  const reduceMotion = useReducedMotion();

  const reveal = (delay: number) =>
    reduceMotion
      ? { initial: { opacity: 1 }, whileInView: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 14, filter: "blur(4px)" },
          whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
          viewport: { once: true, amount: 0.35 },
          transition: {
            type: "tween" as const,
            duration: 0.45,
            ease: EASE_OUT,
            delay,
          },
        };

  return (
    <KaleidoTunnel
      tint="#F4F3EF"
      speed={0.45}
      twist={7}
      blur={0.2}
      artworks={TUNNEL_ARTWORKS}
      className="h-lvh min-h-[34rem] w-full overflow-hidden bg-[#F4F3EF]"
    >
      {/* Soft center veil — garante leitura limpa sobre o túnel branco */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,243,239,0.58)_0%,rgba(244,243,239,0.24)_42%,transparent_66%)] md:bg-[radial-gradient(ellipse_at_center,rgba(244,243,239,0.65)_0%,rgba(244,243,239,0.32)_40%,transparent_64%)] xl:bg-[radial-gradient(ellipse_at_center,rgba(244,243,239,0.74)_0%,rgba(244,243,239,0.38)_38%,transparent_62%)]"
      />

      <div className="pointer-events-none relative mx-auto flex h-full w-full max-w-[1600px] flex-col min-[1600px]:max-w-none">
        <div className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center px-5 py-16 md:px-12 xl:px-6">
          <div className="pointer-events-none relative z-20 flex w-full max-w-[360px] flex-col items-center md:max-w-[540px]">
            {/* Soft warm-paper veil so tunnel lines don’t fight the type */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-[290px] w-[350px] -translate-x-1/2 -translate-y-1/2 bg-[#F4F3EF] blur-[36px] md:h-[360px] md:w-[520px] md:blur-[50px] xl:h-[350px] xl:w-[520px] xl:blur-[44px]"
            />

            <div className="relative flex w-full flex-col items-center gap-8 md:gap-9">
              <motion.blockquote {...reveal(0.12)} className="w-full">
                <p className="mx-auto w-full max-w-[20ch] text-center font-instrument-serif font-normal text-[clamp(2rem,4.1vw,3.4rem)] leading-[1.12] tracking-[-0.025em] text-[#161513] text-balance">
                  “As pessoas querem ver
                  <br className="hidden md:block" />{" "}
                  a obra de perto, observar
                  <br className="hidden md:block" />{" "}
                  a textura e a dimensão.”
                </p>
              </motion.blockquote>

              <motion.div
                {...reveal(0.24)}
                className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 sm:gap-[17px] md:gap-[22px] xl:gap-4"
              >
                <HeroButton
                  href="/acervo"
                  variant="primary"
                  aria-label="Explorar galeria"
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
        </div>
      </div>
    </KaleidoTunnel>
  );
}
