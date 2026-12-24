"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { artworkById, parseCm } from "./artwork-dimensions";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Elevation drawing in centimetres. Wall 360 × 280, sofa 220 wide, hanging axis 150 from the floor. */
const VIEW = { x: -34, y: -22, w: 428, h: 336 };
const WALL = { w: 360, h: 280 };
const SOFA = { x: 70, w: 220 };
const AXIS_Y = WALL.h - 150;
const CENTER_X = SOFA.x + SOFA.w / 2;

type Placed = { src: string; alt: string; x: number; y: number; w: number; h: number };

function layout(
  ids: string[],
  gap: number,
  options?: { cols?: number; pieceSize?: number },
) {
  const pieces = ids.flatMap((id) => {
    const work = artworkById(id);
    const parsed = parseCm(work.dimensions);
    const w = options?.pieceSize ?? parsed.w;
    const h = options?.pieceSize ?? parsed.h;
    return work.images.map((src, index) => ({
      src,
      alt:
        work.images.length > 1
          ? `${work.title}, peça ${index + 1} de ${work.images.length}, ${work.artist}`
          : `${work.title}, ${work.artist}`,
      w,
      h,
    }));
  });

  if (options?.cols && options.cols > 1) {
    const cols = options.cols;
    const rows = Math.ceil(pieces.length / cols);
    const cellW = Math.max(...pieces.map((p) => p.w));
    const cellH = Math.max(...pieces.map((p) => p.h));
    const totalW = cols * cellW + gap * (cols - 1);
    const totalH = rows * cellH + gap * (rows - 1);
    const startX = CENTER_X - totalW / 2;
    const startY = AXIS_Y - totalH / 2;

    const placed: Placed[] = pieces.map((piece, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      return {
        ...piece,
        x: startX + col * (cellW + gap) + (cellW - piece.w) / 2,
        y: startY + row * (cellH + gap) + (cellH - piece.h) / 2,
      };
    });

    return {
      placed,
      left: startX,
      right: startX + totalW,
      top: startY,
      bottom: startY + totalH,
    };
  }

  const total = pieces.reduce((sum, piece) => sum + piece.w, 0) + gap * (pieces.length - 1);
  let cursor = CENTER_X - total / 2;
  const placed: Placed[] = pieces.map((piece) => {
    const x = cursor;
    cursor += piece.w + gap;
    return { ...piece, x, y: AXIS_Y - piece.h / 2 };
  });
  const top = Math.min(...placed.map((p) => p.y));
  const bottom = Math.max(...placed.map((p) => p.y + p.h));
  return { placed, left: CENTER_X - total / 2, right: CENTER_X + total / 2, top, bottom };
}

const COMPOSITIONS = [
  {
    id: "unica",
    label: "Obra única",
    caption: "Cubo Blue, Tatá Menotti · 70 × 90 cm",
    ...layout(["cubo-blue"], 0),
  },
  {
    id: "par",
    label: "Par",
    caption: "Verte e Peach, Tatá Menotti · 60 × 80 cm cada",
    ...layout(["verte-pantone", "peach-pantone"], 10),
  },
  {
    id: "conjunto",
    label: "Conjunto",
    caption: "Pulso, Dani Braido · 4 telas de 23 × 23 cm",
    ...layout(["pulso"], 8, { cols: 2, pieceSize: 42 }),
  },
] as const;

const STEPS = [
  {
    term: "Leitura do projeto",
    detail:
      "Análise de planta, fotos ou render, paleta de materiais e incidência de luz ao longo do dia.",
  },
  {
    term: "Curadoria ou encomenda",
    detail:
      "Seleção precisa no acervo da galeria ou criação de uma peça original com nossos artistas, feita sob medida para o projeto.",
  },
  {
    term: "Instalação",
    detail:
      "Definição técnica de altura, eixo e iluminação com olhar de expografia, e montagem final feita pela equipe da RAW no local.",
  },
] as const;

const px = (cm: number, origin: number, span: number) => `${((cm - origin) / span) * 100}%`;
const left = (cm: number) => px(cm, VIEW.x, VIEW.w);
const top = (cm: number) => px(cm, VIEW.y, VIEW.h);

const EASE = "power3.out";

function DimLabel({
  x,
  y,
  children,
  vertical = false,
}: {
  x: number;
  y: number;
  children: string;
  vertical?: boolean;
}) {
  return (
    <span
      data-dim-label
      className="absolute whitespace-nowrap bg-[#EAE8E1] px-1 font-tight text-[9px] uppercase leading-none tracking-[0.14em] text-[#161513]/60 tabular-nums md:text-[10px]"
      style={{
        left: left(x),
        top: top(y),
        transform: `translate(-50%, -50%)${vertical ? " rotate(-90deg)" : ""}`,
      }}
    >
      {children}
    </span>
  );
}

/** Stroke widths are in centimetres of the drawing; `pathLength` draw-ons break with non-scaling strokes. */
const STROKE = {
  fill: "none",
  stroke: "#161513",
  strokeWidth: 0.8,
};

export default function GaleriaProjetos() {
  const rootRef = useRef<HTMLElement>(null);
  const hasSwitched = useRef(false);
  const [active, setActive] = useState(0);
  const composition = COMPOSITIONS[active];
  const { left: cl, right: cr, top: ct, bottom: cb } = composition;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const burnRoot = rootRef.current?.closest<HTMLElement>(".pbt-root");
        const burnRevealStart = () => {
          const offset = Number(burnRoot?.dataset.pbtRevealOffset ?? 0);
          return offset > 0 ? `${offset}px top` : "16% top";
        };

        gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
          gsap.fromTo(
            group.querySelectorAll("[data-reveal]"),
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: EASE,
              stagger: 0.09,
              scrollTrigger: burnRoot
                ? { trigger: burnRoot, start: burnRevealStart }
                : { trigger: group, start: "top 80%" },
            },
          );
        });

        gsap.fromTo(
          "[data-hairline]",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.1,
            ease: EASE,
            stagger: 0.12,
            scrollTrigger: burnRoot
              ? { trigger: burnRoot, start: burnRevealStart }
              : { trigger: "[data-steps]", start: "top 85%" },
          },
        );

        const tl = gsap.timeline({
          scrollTrigger: burnRoot
            ? { trigger: burnRoot, start: burnRevealStart }
            : { trigger: "[data-elevation]", start: "top 78%" },
        });
        tl.fromTo(
          "[data-draw]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", stagger: 0.05 },
        )
          .fromTo(
            "[data-elevation] [data-piece]",
            { autoAlpha: 0, y: -12 },
            { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.06 },
            "-=0.7",
          )
          .fromTo(
            "[data-dim]",
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.7, ease: "power2.out", stagger: 0.08 },
            "-=0.4",
          )
          .fromTo(
            "[data-dim-label]",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.4, stagger: 0.04 },
            "-=0.4",
          );
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      if (!hasSwitched.current) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline()
          .fromTo(
            "[data-composition] [data-piece]",
            { autoAlpha: 0, y: -12 },
            { autoAlpha: 1, y: 0, duration: 0.7, ease: EASE, stagger: 0.06 },
          )
          .fromTo(
            "[data-composition] [data-dim]",
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.6, ease: "power2.out", stagger: 0.08 },
            "-=0.45",
          )
          .fromTo(
            "[data-composition] [data-dim-label]",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.35, stagger: 0.04 },
            "-=0.35",
          );
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [active], revertOnUpdate: true },
  );

  const select = (index: number) => {
    if (index === active) return;
    hasSwitched.current = true;
    setActive(index);
  };

  const dimTop = ct - 12;
  const dimRight = cr + 12;

  return (
    <section
      ref={rootRef}
      aria-labelledby="galeria-projetos-title"
      className="relative flex min-h-lvh w-full items-center overflow-hidden bg-[#F4F3EF] pt-24 pb-12 text-[#161513] lg:pt-24 lg:pb-10"
    >
      <div className="g-wrap w-full">
        <div
          data-reveal-group
          className="grid grid-cols-1 gap-y-7 lg:grid-cols-[1.08fr_1.12fr] lg:items-stretch lg:gap-x-10 lg:gap-y-10"
        >
          <div className="contents lg:flex lg:flex-col lg:justify-between">
            <div className="contents lg:block">
              <h2
                id="galeria-projetos-title"
                data-reveal
                className="order-1 text-center font-instrument-serif text-[clamp(2.75rem,5vw,5.2rem)] font-normal leading-[0.94] tracking-[-0.025em] text-balance lg:order-none lg:text-left lg:text-[clamp(3.6rem,5vw,5.2rem)]"
              >
                A obra certa, na medida da parede.
              </h2>
              <p
                data-reveal
                className="order-3 mx-auto mt-0 max-w-[48ch] text-center font-tight text-[15px] leading-[1.55] tracking-[-0.01em] text-[#161513]/75 text-pretty md:text-[15.5px] lg:order-none lg:mx-0 lg:mt-8 lg:text-left"
              >
                Cada espaço pede uma escala, uma luz e um ritmo próprios.
                Trabalhamos lado a lado com arquitetos, designers de interiores e
                colecionadores para escolher ou encomendar a obra que dialoga de
                verdade com a arquitetura do ambiente.
              </p>
            </div>

            <dl data-steps className="order-4 mt-1 lg:order-none lg:mt-6">
              {STEPS.map(({ term, detail }) => (
                <div key={term} data-reveal className="relative py-3 last:pb-0">
                  <span
                    data-hairline
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px origin-left bg-[#C8C4BA]"
                  />
                  <div className="grid grid-cols-1 gap-y-1 sm:grid-cols-[minmax(0,10.5rem)_1fr] sm:gap-x-5">
                    <dt className="font-tight text-[11px] uppercase leading-[1.8] tracking-[0.18em] text-[#161513]">
                      {term}
                    </dt>
                    <dd className="font-tight text-[14px] leading-[1.5] tracking-[-0.01em] text-[#161513]/65">
                      {detail}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <figure className="order-2 flex flex-col lg:order-none lg:pl-2">
            <div
              role="group"
              aria-label="Composições na parede"
              className="flex flex-wrap gap-x-6 gap-y-1 border-b border-[#C8C4BA]"
            >
              {COMPOSITIONS.map((item, index) => {
                const isActive = index === active;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => select(index)}
                    className={`relative -mb-px min-h-10 cursor-pointer border-b py-2 font-tight text-[13px] font-medium tracking-[-0.01em] transition-colors duration-300 ${
                      isActive
                        ? "border-[#161513] text-[#161513]"
                        : "border-transparent text-[#161513]/45 hover:text-[#161513]/80"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-1 items-center justify-center bg-[#EAE8E1] px-2 py-2 lg:px-4">
              <div
                data-elevation
                className="relative w-full"
                style={{
                  aspectRatio: `${VIEW.w} / ${VIEW.h}`,
                  maxWidth: `min(100%, calc(min(420px, 52svh) * ${VIEW.w} / ${VIEW.h}))`,
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
                  className="absolute inset-0 h-full w-full overflow-visible"
                >
                  <g opacity={0.85}>
                    <path data-draw pathLength={1} strokeDasharray="1" d={`M0 0 H${WALL.w}`} {...STROKE} />
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M-24 ${WALL.h} H${WALL.w + 24}`}
                      {...STROKE}
                      strokeWidth={1.3}
                    />
                    <path data-draw pathLength={1} strokeDasharray="1" d={`M0 0 V${WALL.h}`} {...STROKE} />
                    <path data-draw pathLength={1} strokeDasharray="1" d={`M${WALL.w} 0 V${WALL.h}`} {...STROKE} />
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M0 ${WALL.h - 8} H${WALL.w}`}
                      {...STROKE}
                      opacity={0.4}
                    />
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M${SOFA.x + 2} ${WALL.h - 4} V222 H90 V200 H270 V222 H${SOFA.x + SOFA.w - 2} V${WALL.h - 4} Z`}
                      {...STROKE}
                    />
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M90 238 H270 M180 200 V238 M90 238 V${WALL.h - 4} M270 238 V${WALL.h - 4} M${SOFA.x + 8} ${WALL.h - 4} V${WALL.h} M${SOFA.x + SOFA.w - 8} ${WALL.h - 4} V${WALL.h}`}
                      {...STROKE}
                      opacity={0.55}
                    />
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d="M110 0 V7 M250 0 V7"
                      {...STROKE}
                    />
                    <circle cx={110} cy={10} r={3} {...STROKE} />
                    <circle cx={250} cy={10} r={3} {...STROKE} />
                  </g>

                  <path
                    d={`M0 ${AXIS_Y} H${WALL.w}`}
                    {...STROKE}
                    strokeDasharray="3 4"
                    strokeWidth={0.5}
                    opacity={0.35}
                  />

                  <g opacity={0.55}>
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M-18 ${AXIS_Y} V${WALL.h} M-22 ${AXIS_Y} H-14 M-22 ${WALL.h} H-14`}
                      {...STROKE}
                    />
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M${WALL.w + 18} 0 V${WALL.h} M${WALL.w + 14} 0 H${WALL.w + 22} M${WALL.w + 14} ${WALL.h} H${WALL.w + 22}`}
                      {...STROKE}
                    />
                    <path
                      data-draw
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M${SOFA.x} ${WALL.h + 14} H${SOFA.x + SOFA.w} M${SOFA.x} ${WALL.h + 10} V${WALL.h + 18} M${SOFA.x + SOFA.w} ${WALL.h + 10} V${WALL.h + 18}`}
                      {...STROKE}
                    />
                  </g>

                  <g key={composition.id} data-composition opacity={0.75}>
                    <path
                      data-dim
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M${cl} ${dimTop} H${cr} M${cl} ${dimTop - 4} V${dimTop + 4} M${cr} ${dimTop - 4} V${dimTop + 4}`}
                      {...STROKE}
                    />
                    <path
                      data-dim
                      pathLength={1}
                      strokeDasharray="1"
                      d={`M${dimRight} ${ct} V${cb} M${dimRight - 4} ${ct} H${dimRight + 4} M${dimRight - 4} ${cb} H${dimRight + 4}`}
                      {...STROKE}
                    />
                  </g>
                </svg>

                <div key={composition.id} data-composition className="absolute inset-0">
                  {composition.placed.map((piece) => (
                    <div
                      key={piece.src}
                      data-piece
                      className="absolute shadow-[0_1px_1px_rgba(22,21,19,0.10),0_12px_18px_-12px_rgba(22,21,19,0.45)]"
                      style={{
                        left: left(piece.x),
                        top: top(piece.y),
                        width: `${(piece.w / VIEW.w) * 100}%`,
                        height: `${(piece.h / VIEW.h) * 100}%`,
                      }}
                    >
                      <Image
                        src={piece.src}
                        alt={piece.alt}
                        fill
                        sizes="(min-width: 1024px) 14vw, 25vw"
                        className="object-cover"
                      />
                    </div>
                  ))}

                  <DimLabel x={CENTER_X} y={dimTop - 8}>
                    {`${Math.round(cr - cl)} cm`}
                  </DimLabel>
                  <DimLabel x={dimRight + 9} y={(ct + cb) / 2} vertical>
                    {`${Math.round(cb - ct)} cm`}
                  </DimLabel>
                </div>

                <DimLabel x={-18} y={(AXIS_Y + WALL.h) / 2} vertical>
                  Eixo 150 cm
                </DimLabel>
                <DimLabel x={WALL.w + 18} y={WALL.h / 2} vertical>
                  Pé-direito 280 cm
                </DimLabel>
                <DimLabel x={CENTER_X} y={WALL.h + 24}>
                  Sofá 220 cm
                </DimLabel>
              </div>
            </div>

            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-[#C8C4BA] pt-2.5 font-tight text-[12px] leading-snug tracking-[-0.01em] text-[#161513]/60">
              <span aria-live="polite" className="text-[#161513]">
                {composition.caption}
              </span>
              <span>Elevação ilustrativa · parede de 3,60 m</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
