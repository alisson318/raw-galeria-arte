'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export interface FeaturedArtwork {
  id: string;
  title: string;
  artist: string;
  medium: string;
  dimensions: string;
  image: string;
  alt: string;
  objectPosition?: string;
}

const FEATURED_ARTWORKS: FeaturedArtwork[] = [
  {
    id: 'obra-01',
    title: 'Relevo em Ouro',
    artist: 'Acervo RAW',
    medium: 'Relevo escultórico em exposição',
    dimensions: 'Sala Principal',
    image: '/assets/galeria-6.jpeg',
    alt: 'Detalhe de obra em exposição na RAW Galeria de Arte',
    objectPosition: '42% 38%',
  },
  {
    id: 'obra-02',
    title: 'Essence',
    artist: 'Zeno Constantino',
    medium: 'Acrílica espatulada sobre tela',
    dimensions: 'Obra original',
    image: '/assets/essence-zeno.png',
    alt: 'Essence, pintura em acrílica espatulada de Zeno Constantino no acervo RAW',
    objectPosition: 'center center',
  },
  {
    id: 'obra-03',
    title: 'Damiana',
    artist: 'Rafa Tulu',
    medium: 'Acrílica sobre tela',
    dimensions: 'Obra original',
    image: '/assets/damiana.png',
    alt: 'Damiana, pintura contemporânea de Rafa Tulu no acervo RAW',
    objectPosition: 'center center',
  },
  {
    id: 'obra-04',
    title: 'Série Pannellata',
    artist: 'Jamile Elias',
    medium: 'Acrílica sobre tela',
    dimensions: 'Obra original',
    image: '/assets/pannellata.png',
    alt: 'Série Pannellata, pintura em camadas de Jamile Elias no acervo RAW',
    objectPosition: 'center center',
  },
];

const SLIDE_DURATION_MS = 6500;

export default function GaleriaHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isPaused || reducedMotion || FEATURED_ARTWORKS.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FEATURED_ARTWORKS.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, reducedMotion, activeIndex]);

  const current = FEATURED_ARTWORKS[activeIndex];
  const formatIndex = (idx: number) => String(idx + 1).padStart(2, '0');

  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % FEATURED_ARTWORKS.length);

  const handlePrev = () =>
    setActiveIndex((prev) => (prev - 1 + FEATURED_ARTWORKS.length) % FEATURED_ARTWORKS.length);

  const handleFrameMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x, y });
  };

  return (
    <section
      aria-label="Abertura RAW Galeria de Arte"
      data-nav-tone="dark"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setPointer({ x: 0, y: 0 });
      }}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#0D0C0B] text-[#F4F1EA] flex flex-col justify-between pt-24 pb-8 sm:pt-28 lg:pt-32 lg:pb-12"
    >
      {/* Ambient artwork color echo (subtle gallery wall lighting shift) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {FEATURED_ARTWORKS.map((work, idx) => (
          <div
            key={work.id}
            className="absolute inset-0 transition-opacity duration-1000 ease-out"
            style={{ opacity: idx === activeIndex ? 0.14 : 0 }}
          >
            <Image
              alt=""
              className="object-cover blur-3xl scale-110 saturate-75"
              fill
              sizes="100vw"
              src={work.image}
            />
          </div>
        ))}
        {/* Architectural track-light beam from top right + deep edge vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 62% 52% at 74% 18%, rgba(214, 193, 151, 0.13) 0%, rgba(13, 12, 11, 0.62) 55%, #0D0C0B 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(13,12,11,0.75) 0%, rgba(13,12,11,0.18) 32%, rgba(13,12,11,0.88) 100%)',
          }}
        />
      </div>

      {/* Main 12-column architectural exhibition grid */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-8 flex items-center">
        <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
          {/* LEFT COLUMN — Editorial Authority & Controls */}
          <div className="lg:col-span-7 flex flex-col justify-between lg:pr-6">
            <div>
              {/* Eyebrow + live exhibition counter */}
              <div className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#A8A297]">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D6C197]" />
                <span>A Galeria · Maringá, PR</span>
                <span className="h-px w-8 bg-white/15" />
                <span className="text-[#D6C197]">
                  {formatIndex(activeIndex)} / {formatIndex(FEATURED_ARTWORKS.length - 1)}
                </span>
              </div>

              {/* Monumental H1 */}
              <h1 className="font-serif font-light text-[clamp(2.75rem,5.2vw,5.4rem)] leading-[0.97] tracking-[-0.025em] text-[#F4F1EA]">
                <span className="block">
                  Uma obra{' '}
                  <em className="font-light italic text-[#D6C197]">original</em>
                </span>
                <span className="block">muda o ar da sala.</span>
              </h1>

              {/* Subheadline */}
              <p className="mt-6 max-w-[46ch] text-[15px] sm:text-[17px] leading-[1.65] font-light text-[#B8B2A7]">
                Fundada pela artista Jamile Elias, a RAW reúne nomes consagrados e novas vozes da arte contemporânea brasileira, com curadoria sob medida para arquitetos, designers de interiores e colecionadores.
              </p>

              {/* Bulletproof High-Contrast CTAs */}
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="/acervo"
                  style={{ backgroundColor: '#F4F1EA', color: '#0D0C0B' }}
                  className="group inline-flex items-center gap-3 px-7 py-4 text-[12px] font-medium uppercase tracking-[0.16em] transition-all duration-300 hover:bg-[#D6C197] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D6C197]"
                >
                  <span>Explorar o acervo</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                  >
                    &rarr;
                  </span>
                </Link>

                <a
                  href="#contato"
                  style={{ color: '#F4F1EA' }}
                  className="inline-flex items-center gap-3 border border-white/20 px-7 py-4 text-[12px] font-normal uppercase tracking-[0.16em] transition-colors duration-300 hover:border-[#D6C197]/70 hover:bg-white/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D6C197]"
                >
                  <span>Agendar uma visita</span>
                </a>
              </div>
            </div>

            {/* Curatorial Exhibition Index (Interactive Switcher) */}
            <div className="mt-12 lg:mt-16 pt-6 border-t border-white/[0.1]">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8E887E]">
                  Recorte em exposição
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E887E]">
                  Rua José do Patrocínio, 558
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {FEATURED_ARTWORKS.map((work, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={work.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-pressed={isActive}
                      className="group relative text-left pt-3 pb-1 transition-opacity duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#D6C197]"
                    >
                      {/* Top hairline track + animated fill */}
                      <span className="absolute top-0 left-0 right-0 h-px bg-white/15 overflow-hidden">
                        {isActive && (
                          <span
                            key={`progress-${activeIndex}`}
                            className="raw-hero-progress block h-full w-full bg-[#D6C197]"
                            style={{
                              animationPlayState: isPaused ? 'paused' : 'running',
                            }}
                          />
                        )}
                      </span>

                      <span
                        className={`block font-mono text-[10px] tracking-[0.18em] transition-colors ${
                          isActive
                            ? 'text-[#D6C197]'
                            : 'text-[#757068] group-hover:text-[#B8B2A7]'
                        }`}
                      >
                        {formatIndex(idx)}
                      </span>
                      <span
                        className={`mt-1 block truncate font-serif text-[15px] leading-snug transition-colors ${
                          isActive
                            ? 'text-[#F4F1EA]'
                            : 'text-[#8E887E] group-hover:text-[#D5D0C7]'
                        }`}
                      >
                        {work.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] font-light text-[#757068]">
                        {work.artist}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN — Monumental Upright Framed Artwork Plinth */}
          <div className="lg:col-span-5 flex flex-col">
            <div
              onMouseMove={handleFrameMouseMove}
              onMouseLeave={() => setPointer({ x: 0, y: 0 })}
              className="relative bg-[#151412] p-3 sm:p-4 border border-white/[0.09] shadow-[0_36px_90px_-24px_rgba(0,0,0,0.9)]"
            >
              {/* Subtle top gallery track-light rail accent */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#D6C197]/65 to-transparent"
              />

              {/* Upright Artwork Stage with Curtain Clip-Path Wipe */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#100F0E]">
                {FEATURED_ARTWORKS.map((work, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={work.id}
                      aria-hidden={!isActive}
                      className="absolute inset-0 will-change-transform"
                      style={{
                        zIndex: isActive ? 2 : 1,
                        clipPath: isActive ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                        opacity: isActive ? 1 : 0,
                        transition: reducedMotion
                          ? 'opacity 300ms ease'
                          : 'clip-path 950ms cubic-bezier(0.16, 1, 0.3, 1), opacity 650ms ease',
                      }}
                    >
                      <div
                        className="relative h-full w-full will-change-transform"
                        style={{
                          transform: isActive
                            ? `scale(1.03) translate3d(${pointer.x * -7}px,${pointer.y * -7}px, 0)`
                            : 'scale(1.1)',
                          transition: reducedMotion
                            ? 'none'
                            : 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }}
                      >
                        <Image
                          alt={work.alt}
                          className="object-cover"
                          fill
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          fetchPriority={idx === 0 ? 'high' : 'auto'}
                          sizes="(max-width: 1024px) 92vw, 38vw"
                          src={work.image}
                          style={{ objectPosition: work.objectPosition ?? 'center center' }}
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Subtle museum lighting gradient inside frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-white/[0.05] via-transparent to-black/30"
                />
              </div>

              {/* Synced Museum Wall Label (Cartela de Parede) */}
              <div className="mt-4 flex items-end justify-between gap-4 border-t border-white/[0.08] pt-3.5 px-1">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6C197]">
                    Obra em destaque · {formatIndex(activeIndex)}
                  </p>
                  <p className="mt-1 truncate font-serif italic text-[20px] leading-tight text-[#F4F1EA]">
                    {current.title}
                  </p>
                  <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E988E]">
                    {current.artist} · {current.medium} · {current.dimensions}
                  </p>
                </div>

                {/* Minimal Prev / Next Controls */}
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Obra anterior"
                    className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#F4F1EA] transition-colors hover:border-[#D6C197] hover:text-[#D6C197]"
                  >
                    &larr;
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Próxima obra"
                    className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#F4F1EA] transition-colors hover:border-[#D6C197] hover:text-[#D6C197]"
                  >
                    &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
