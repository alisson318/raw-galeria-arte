"use client";

import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";

/** Easy-to-edit gallery images for the vortex cards */
export const VORTEX_IMAGES = [
  { src: "/assets/story-1.jpeg", alt: "Obra contemporânea — story 1" },
  { src: "/assets/story-2.jpeg", alt: "Obra contemporânea — story 2" },
  { src: "/assets/story-3.jpeg", alt: "Obra contemporânea — story 3" },
  { src: "/assets/galeria-1.jpeg", alt: "Acervo RAW — galeria 1" },
  { src: "/assets/galeria-2.jpeg", alt: "Acervo RAW — galeria 2" },
  { src: "/assets/galeria-3.jpeg", alt: "Acervo RAW — galeria 3" },
  { src: "/assets/galeria-4.jpeg", alt: "Acervo RAW — galeria 4" },
  { src: "/assets/galeria-5.jpeg", alt: "Acervo RAW — galeria 5" },
] as const;

interface VortexCardData {
  item: { src: string; alt: string };
  baseAngle: number;
  radiusX: number;
  radiusY: number;
  depthOffset: number;
  z: number;
}

const generateVortexCards = (): VortexCardData[] => {
  const total = VORTEX_IMAGES.length;
  return VORTEX_IMAGES.map((item, i) => {
    const angle = (i / total) * Math.PI * 3;
    const radiusBase = 18 + i * 2.2;

    return {
      item,
      baseAngle: (angle * 180) / Math.PI,
      radiusX: radiusBase,
      radiusY: radiusBase * 0.65,
      depthOffset: (i / total) * 0.35,
      z: i + 1,
    };
  });
};

const VORTEX_CARDS = generateVortexCards();

function VortexCard({
  card,
  progress,
}: {
  card: VortexCardData;
  progress: MotionValue<number>;
}) {
  const { item, baseAngle, radiusX, radiusY, depthOffset, z } = card;

  const currentAngle = useTransform(progress, [0, 0.84], [baseAngle, baseAngle + 180]);
  const x = useTransform(currentAngle, (a) => Math.cos((a * Math.PI) / 180) * radiusX);
  const y = useTransform(currentAngle, (a) => Math.sin((a * Math.PI) / 180) * radiusY);

  const localP = useTransform(progress, [0, 0.82], [-depthOffset, 1.32 - depthOffset]);
  const scale = useTransform(localP, [0, 0.25, 0.75, 1], [0.15, 0.7, 1.25, 3.2]);
  const opacity = useTransform(localP, [0, 0.12, 0.72, 0.92], [0, 1, 1, 0]);
  const xPos = useTransform(x, (val) => `calc(-50% + ${val}vw)`);
  const yPos = useTransform(y, (val) => `calc(-50% + ${val}vh)`);
  const rotate = useTransform(currentAngle, (a) => a * 0.35);

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 will-change-transform origin-center w-28 h-40 sm:w-36 sm:h-52 md:w-48 md:h-64 pointer-events-none"
      style={{
        zIndex: z,
        x: xPos,
        y: yPos,
        rotate,
        scale,
        opacity,
      }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-xl border border-white/15 bg-[#111] shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.src}
          alt={item.alt}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 pointer-events-none" />
      </div>
    </motion.div>
  );
}

type ZAxisVortexProps = {
  title?: string;
};

export default function ZAxisVortex({
  title = "Como a arte transforma o espaço que você habita?",
}: ZAxisVortexProps) {
  const wrapRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    restDelta: 0.001,
  });

  const titleScale = useTransform(progress, [0, 0.32, 0.52], [1, 1.28, 1.72]);
  const titleOpacity = useTransform(progress, [0, 0.24, 0.4, 0.5], [1, 1, 0.3, 0]);
  const cardsLayerOpacity = useTransform(scrollYProgress, [0.78, 0.85], [1, 0]);
  const stageOpacity = useTransform(scrollYProgress, [0.86, 0.98], [1, 0]);

  return (
    <section
      ref={wrapRef}
      className="relative z-20 -mb-[140vh] h-[240vh] w-full text-white pointer-events-none"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <motion.div
          className="relative h-full w-full bg-black"
          style={{ opacity: stageOpacity }}
        >
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-[42vw] h-[42vw] max-w-[680px] max-h-[680px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.05)_0%,transparent_70%)] blur-2xl" />
          </div>

          <motion.div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{ opacity: cardsLayerOpacity }}
          >
            {VORTEX_CARDS.map((card, i) => (
              <VortexCard key={i} card={card} progress={progress} />
            ))}
          </motion.div>

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 px-6">
            <motion.h2
              className="max-w-[1500px] mx-auto font-serif font-light text-white text-center text-5xl md:text-7xl lg:text-8xl xl:text-[7rem] leading-[1.1] tracking-wide select-none"
              style={{
                scale: titleScale,
                opacity: titleOpacity,
              }}
            >
              {title}
            </motion.h2>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
