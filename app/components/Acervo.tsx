"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

type Artwork = {
  title: string;
  subtitle: string;
  description: string;
  image: string;
};

const artworks: Artwork[] = [
  {
    title: "Essence",
    subtitle: "Artista Zeno Constantino",
    description:
      "As obras de arte de Zeno Constantino revelam uma maestria singular na técnica da espatulada, onde o acrílico ganha volume e um movimento vibrante. O artista plástico busca inspiração na essência das estações, traduzindo as mudanças da natureza em camadas táteis que equilibram cores neutras, frias e quentes.",
    image: "/assets/essence-zeno.webp",
  },
  {
    title: "Recorte Vital",
    subtitle: "Artista Ana Laura B Kamien",
    description:
      "A artista Ana Laura B Kamien encanta pela leveza sublime de seus traços, com maestria no mão livre, que transita entre objetos, desenhos de faces e corpos, além de criações abstratas. Ao unir a transparência da aquarela à força acrílica, ela brinca também com texturas que dão profundidade e vida às suas composições. É um trabalho onde a técnica impecável se encontra com a liberdade criativa.",
    image: "/assets/recorte-vital.webp",
  },
  {
    title: "Geopato",
    subtitle: "Artista Didó",
    description:
      "O artista plástico Didó desenvolve uma produção marcada pela liberdade expressiva e pela força das cores. Suas obras transitam entre fantasia e a interpretação subjetiva, explorando a desfiguração como linguagem poética. Com traços firmes e identidade visual bem definida, trabalha com técnicas como pastel seco, acrílica e tinta a óleo, construindo composições que convidam o olhar a brincar, sentir e imaginar.",
    image: "/assets/geopato.webp",
  },
  {
    title: "Damiana",
    subtitle: "Artista Rafa Tulu",
    description:
      "Rafa Tulu desenvolve uma pintura marcada por cores vibrantes e pela força do olhar humano. À distância, suas obras parecem composições harmoniosas e quase abstratas. Na aproximação, revelam faces carregadas de subjetividade e emoção. O artista convida a um encontro íntimo, onde a obra transforma conforme o olhar. Sua pintura vai além do ver: é sentir e se conectar com o invisível.",
    image: "/assets/damiana.webp",
  },
  {
    title: "Série Pannellata",
    subtitle: "Artista Jamile Elias",
    description:
      "A série Pannellata revela uma faceta mais serena e trabalhosa das obras de Jamile Elias. Enquanto a série Giardino é uma explosão de liberdade - onde o pincel abusa dos escorridos e da fluidez, a Pannellata é mais contida. O resultado exala elegância através de sobreposição minuciosa de camadas de cores, construindo uma profundidade que convida ao silêncio, tranquilidade e equilíbrio. O sinônimo perfeito para a obra desta série - sofisticação.",
    image: "/assets/pannellata.webp",
  },
];

const SLIDE_DURATION = 6000;
const TRANSITION_DURATION = 800;

export default function Acervo() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const goToSlide = useCallback(
    (index: number) => {
      if (isTransitioning || index === currentIndex) return;
      setIsTransitioning(true);
      setProgress(0);

      setTimeout(() => {
        setCurrentIndex(index);
        setTimeout(() => {
          setIsTransitioning(false);
        }, 50);
      }, TRANSITION_DURATION / 2);
    },
    [isTransitioning, currentIndex],
  );

  const goNext = useCallback(() => {
    goToSlide((currentIndex + 1) % artworks.length);
  }, [currentIndex, goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide((currentIndex - 1 + artworks.length) % artworks.length);
  }, [currentIndex, goToSlide]);

  useEffect(() => {
    if (isPaused) return;

    progressRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + 100 / (SLIDE_DURATION / 50);
      });
    }, 50);

    intervalRef.current = setInterval(() => {
      goNext();
    }, SLIDE_DURATION);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, [currentIndex, isPaused, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 60) {
      if (diff > 0) goNext();
      else goPrev();
    }
  };

  const currentSlide = artworks[currentIndex];
  const fadeClass = isTransitioning
    ? "opacity-0 translate-y-3"
    : "opacity-100 translate-y-0";

  return (
    <section
      id="acervo"
      className="relative overflow-hidden bg-black text-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(255,255,255,0.04)_0%,transparent_70%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col lg:flex-row lg:items-center">
        {/* Left: Text */}
        <div className="flex w-full items-center px-8 py-20 lg:w-[45%] lg:px-16 lg:py-32">
          <div className="w-full max-w-xl">
            <div
              className={`mb-8 flex items-center gap-4 transition-[opacity,transform] duration-500 ease-out ${fadeClass}`}
            >
              <span className="h-px w-10 bg-white/40" />
              <span className="text-xs tracking-[0.2em] text-zinc-500 uppercase">
                {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(artworks.length).padStart(2, "0")}
              </span>
            </div>

            <h2
              className={`${playfair.className} mb-4 text-4xl font-medium tracking-tight text-white transition-[opacity,transform] duration-500 ease-out md:text-5xl lg:text-6xl ${fadeClass}`}
            >
              {currentSlide.title}
            </h2>

            <p
              className={`mb-6 text-sm tracking-[0.18em] text-zinc-400 uppercase transition-[opacity,transform] duration-500 ease-out ${fadeClass}`}
            >
              {currentSlide.subtitle}
            </p>

            <p
              className={`mb-10 text-base leading-relaxed font-light text-zinc-400 transition-[opacity,transform] duration-500 ease-out md:text-lg ${fadeClass}`}
            >
              {currentSlide.description}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white text-white transition-colors duration-300 hover:bg-white hover:text-black"
                aria-label="Obra anterior"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden
                >
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white text-white transition-colors duration-300 hover:bg-white hover:text-black"
                aria-label="Próxima obra"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <Link
              href="/acervo"
              className="mt-12 inline-block border-b border-white pb-2 text-sm tracking-[0.2em] uppercase transition-colors hover:border-zinc-400 hover:text-zinc-400"
            >
              VER ACERVO COMPLETO
            </Link>
          </div>
        </div>

        {/* Right: Image */}
        <div className="relative w-full px-8 pb-16 lg:w-[55%] lg:px-12 lg:py-24 lg:pr-16">
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            <div
              className={`absolute inset-3 transition-opacity duration-500 ease-out md:inset-5 ${
                isTransitioning ? "opacity-0" : "opacity-100"
              }`}
            >
              <Image
                key={currentSlide.image}
                src={currentSlide.image}
                alt={currentSlide.title}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover [animation:acervo-kenburns_6s_ease-out_forwards]"
                priority={currentIndex === 0}
              />
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent" />
            </div>

            <div className="pointer-events-none absolute top-0 left-0 h-10 w-10 border-t border-l border-white/50" />
            <div className="pointer-events-none absolute right-0 bottom-0 h-10 w-10 border-r border-b border-white/50" />
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl gap-4 overflow-x-auto px-8 pb-12 lg:px-16">
        {artworks.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => goToSlide(index)}
            className={`group flex min-w-[7rem] flex-1 flex-col gap-2 text-left transition-opacity ${
              index === currentIndex ? "opacity-100" : "opacity-40 hover:opacity-70"
            }`}
            aria-label={`Ir para ${slide.title}`}
          >
            <div className="h-px w-full overflow-hidden bg-white/20">
              <div
                className="h-full bg-white transition-[width] duration-75 ease-linear"
                style={{
                  width:
                    index === currentIndex
                      ? `${progress}%`
                      : index < currentIndex
                        ? "100%"
                        : "0%",
                }}
              />
            </div>
            <span className="truncate text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
              {slide.title}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
