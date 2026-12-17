import Image from 'next/image';
import Link from 'next/link';

interface WallArtwork {
  id: string;
  title: string;
  artist: string;
  image: string;
  alt: string;
  colSpan: string;
  objectPosition?: string;
}

const WALL_ARTWORKS: WallArtwork[] = [
  {
    id: 'obra-01',
    title: 'Relevo em Ouro',
    artist: 'Acervo RAW',
    image: '/assets/galeria-6.jpeg',
    alt: 'Detalhe de obra com relevo dourado na RAW Galeria de Arte',
    colSpan: 'md:col-span-5',
    objectPosition: '40% 18%',
  },
  {
    id: 'obra-02',
    title: 'Essence',
    artist: 'Zeno Constantino',
    image: '/assets/essence-zeno.png',
    alt: 'Essence, pintura em acrílica espatulada de Zeno Constantino no acervo RAW Galeria de Arte',
    colSpan: 'md:col-span-4',
  },
  {
    id: 'obra-03',
    title: 'Série Pannellata',
    artist: 'Jamile Elias',
    image: '/assets/pannellata.png',
    alt: 'Série Pannellata, pintura em camadas de Jamile Elias no acervo RAW Galeria de Arte',
    colSpan: 'md:col-span-3',
  },
];

export default function GaleriaHero() {
  return (
    <section
      aria-label="Abertura RAW Galeria de Arte"
      className="w-full min-h-[100svh] bg-[#F6F5F1] text-[#161513] flex flex-col justify-between pt-24 pb-8 lg:pt-28 lg:pb-10"
    >
      <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-8 flex flex-col justify-between gap-10">
        {/* TOP EDITORIAL BAND — Quiet Typography + Concise Statement */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end pt-2 lg:pt-4">
          <div className="lg:col-span-7">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#7D7870]">
              RAW Galeria de Arte · Maringá
            </p>
            <h1 className="font-serif font-light text-[clamp(2.5rem,4.6vw,4.75rem)] leading-[0.98] tracking-[-0.025em] text-[#161513]">
              Uma obra original
              <br />
              muda o ar da sala.
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pl-8 flex flex-col items-start gap-6">
            <p className="max-w-[42ch] text-[15px] leading-[1.6] font-light text-[#55514B]">
              Fundada por Jamile Elias, a RAW reúne artistas contemporâneos brasileiros com curadoria sob medida para arquitetos e colecionadores.
            </p>

            <div className="flex flex-wrap items-center gap-7">
              <Link
                href="/acervo"
                className="inline-flex items-center gap-2.5 bg-[#161513] px-6 py-3 text-[12px] font-normal uppercase tracking-[0.14em] text-[#F6F5F1] transition-colors duration-300 hover:bg-[#33302B]"
              >
                <span>Explorar o acervo</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>

              <a
                href="#contato"
                className="border-b border-[#161513]/35 pb-0.5 text-[12px] font-normal uppercase tracking-[0.14em] text-[#161513] transition-colors duration-300 hover:border-[#161513]"
              >
                Agendar visita
              </a>
            </div>
          </div>
        </div>

        {/* BOTTOM EXHIBITION WALL — 3 Upright Curated Artworks Fitting Cleanly Above the Fold */}
        <div className="border-t border-[#161513]/10 pt-6 lg:pt-7">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-5">
            {WALL_ARTWORKS.map((work, idx) => (
              <Link
                key={work.id}
                href="/acervo"
                className={`group flex flex-col ${work.colSpan}`}
              >
                <div className="relative w-full aspect-[4/3] md:aspect-auto md:h-[40vh] md:min-h-[250px] md:max-h-[390px] overflow-hidden bg-[#EAE8E1]">
                  <Image
                    alt={work.alt}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    fill
                    loading="eager"
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    sizes="(max-width: 768px) 92vw, 35vw"
                    src={work.image}
                    style={work.objectPosition ? { objectPosition: work.objectPosition } : undefined}
                  />
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-4">
                  <span className="truncate font-serif text-[15px] text-[#161513]">
                    {work.title}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D7870]">
                    {work.artist}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
