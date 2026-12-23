"use client";

import * as React from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Header from "../../components/Header";
import {
  cachedLayout,
  fitLayout,
  joinStrokes,
  layoutText,
  PACES,
  swash,
  writeSeconds,
  type RawHandName,
  type RawPaceName,
  type RawPara,
  type RawStroke,
} from "../_lib/handwriting-engine";
import {
  buildComposerWhatsAppMessage,
  buildWhatsAppUrl,
  HERO_ENVELOPES,
  HERO_NOTE,
  HERO_WHATSAPP_GREETING,
  PROCESS_STEPS,
  RAW_ADDRESS,
  RAW_CITY,
  RAW_EMAIL,
  RAW_HANDS,
  RAW_INKS,
  RAW_INSTAGRAM,
  RAW_REASONS,
  RAW_SCHEDULE,
  type RawInkId,
  type RawReasonId,
} from "../_lib/raw-contact";
import {
  DESK_BOX,
  DESK_GEO,
  DESK_SIZES,
  HERO_BOX,
  HERO_GEO,
  Plotter,
  ReasonCardArt,
  Script,
  StepArt,
  useOnScreen,
  useReducedMotion,
  WE_GEO,
} from "./PenPlotter";

gsap.registerPlugin(ScrollTrigger);

const MAX_MESSAGE_LENGTH = 240;
const RAD = 180 / Math.PI;

function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="shrink-0"
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42Zm-8.46 18.32h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.73.98.99-3.64-.24-.37a9.85 9.85 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function CopyIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x={9} y={9} width={11} height={11} rx={1.5} />
      <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
    </svg>
  );
}

function useReveal(
  root: { current: HTMLElement | null },
  reduced: boolean,
) {
  React.useEffect(() => {
    const el = root.current;
    if (!el || reduced || typeof IntersectionObserver === "undefined") return;
    const items = Array.from(el.querySelectorAll(".cnt-rv"));
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    for (const it of items) {
      it.setAttribute("data-armed", "");
      io.observe(it);
    }
    return () => io.disconnect();
  }, [root, reduced]);
}

export default function ContatoExperience() {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const sh = `${uid}sh`;

  useReveal(rootRef, reduced);

  /* ---------- 1. Hero live envelope plotter ---------- */
  const stageRef = React.useRef<SVGSVGElement | null>(null);
  const heroSeen = useOnScreen(stageRef);

  const heroLayout = React.useMemo(
    () =>
      fitLayout(
        [
          { text: HERO_NOTE.greeting },
          { text: HERO_NOTE.body },
          { text: HERO_NOTE.sign, align: "right" },
        ],
        "casual",
        HERO_BOX.w,
        HERO_BOX.h,
        [24, 23, 22, 21, 20, 19, 18, 17, 16],
        1.42,
      ),
    [],
  );

  const heroWhatsAppUrl = React.useMemo(
    () => buildWhatsAppUrl(HERO_WHATSAPP_GREETING),
    [],
  );

  const scrollToComposer = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("escrever");
    if (!target) return;
    target.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  /* ---------- 2. Interactive Handwritten Note Composer ---------- */
  const weRef = React.useRef<SVGSVGElement | null>(null);
  const weSeen = useOnScreen(weRef, "0px 0px -15% 0px");
  const weStrokes = React.useMemo(() => {
    if (!weSeen.seen) return [] as RawStroke[];
    const l = layoutText(
      [{ text: "a tinta escreve.", align: "center" }],
      "script",
      82,
      620,
    );
    return l.strokes.concat([swash(110, 510, 138)]);
  }, [weSeen.seen]);

  const [reasonId, setReasonId] = React.useState<RawReasonId>("aquisicao");
  const [greeting, setGreeting] = React.useState("Olá, Jamile");
  const [message, setMessage] = React.useState(RAW_REASONS[0].defaultMessage);
  const [signature, setSignature] = React.useState("");
  const [userEditedMessage, setUserEditedMessage] = React.useState(false);
  const [hand, setHand] = React.useState<RawHandName>("script");
  const [inkId, setInkId] = React.useState<RawInkId>("prussia");
  const [pace, setPace] = React.useState<RawPaceName>("ritmo");
  const [epoch, setEpoch] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  const [draft, setDraft] = React.useState({
    greeting,
    message,
    signature,
  });

  React.useEffect(() => {
    const t = window.setTimeout(
      () => setDraft({ greeting, message, signature }),
      340,
    );
    return () => window.clearTimeout(t);
  }, [greeting, message, signature]);

  const activeReason =
    RAW_REASONS.find((r) => r.id === reasonId) ?? RAW_REASONS[0];
  const activeInk = RAW_INKS.find((i) => i.id === inkId) ?? RAW_INKS[0];

  const handleReasonSelect = (id: RawReasonId) => {
    setReasonId(id);
    const nextReason = RAW_REASONS.find((r) => r.id === id);
    if (nextReason && !userEditedMessage) {
      setMessage(nextReason.defaultMessage);
    }
  };

  const deskRef = React.useRef<SVGSVGElement | null>(null);
  const deskSeen = useOnScreen(deskRef);

  const deskLayout = React.useMemo(() => {
    const paras: RawPara[] = [];
    if (draft.greeting.trim()) paras.push({ text: draft.greeting.trim() });
    if (draft.message.trim()) paras.push({ text: draft.message.trim() });
    if (draft.signature.trim()) {
      paras.push({ text: `— ${draft.signature.trim()}`, align: "right" });
    }
    return fitLayout(paras, hand, DESK_BOX.w, DESK_BOX.h, DESK_SIZES);
  }, [draft, hand]);

  const deskStrokes = deskSeen.seen ? deskLayout.strokes : ([] as RawStroke[]);
  const secs = Math.max(
    1,
    Math.round(writeSeconds(deskLayout.strokes, deskLayout.size, PACES.lento)),
  );

  const barRef = React.useRef<HTMLElement | null>(null);
  const pctRef = React.useRef<HTMLElement | null>(null);
  const onDeskTick = React.useCallback((f: number) => {
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${f.toFixed(4)})`;
    }
    if (pctRef.current) {
      pctRef.current.textContent =
        f >= 1 ? "Bilhete escrito" : `Escrevendo ${Math.round(f * 100)}%`;
    }
  }, []);

  const formattedWhatsAppText = React.useMemo(
    () =>
      buildComposerWhatsAppMessage({
        reason: activeReason.label,
        greeting,
        message,
        signature,
      }),
    [activeReason.label, greeting, message, signature],
  );

  const composerWhatsAppUrl = React.useMemo(
    () => buildWhatsAppUrl(formattedWhatsAppText),
    [formattedWhatsAppText],
  );

  const copyTimerRef = React.useRef<number | null>(null);
  React.useEffect(
    () => () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    },
    [],
  );

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formattedWhatsAppText);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handPreview = (h: RawHandName) =>
    cachedLayout(`aa|${h}`, () => layoutText([{ text: "Aa" }], h, 26, 400));

  /* ---------- 3. Process Steps dashed trail (GSAP ScrollTrigger) ---------- */
  const howRef = React.useRef<HTMLDivElement | null>(null);
  const howPath = React.useRef<SVGPathElement | null>(null);
  const howEnv = React.useRef<SVGGElement | null>(null);
  const howMask = React.useRef<SVGPathElement | null>(null);

  React.useEffect(() => {
    const box = howRef.current;
    const p = howPath.current;
    const mask = howMask.current;
    const env = howEnv.current;
    if (!box || !p) return;

    const applyProgress = (progress: number) => {
      const f = Math.min(1, Math.max(0, progress));
      const L = p.getTotalLength();
      if (mask) mask.style.strokeDashoffset = String(1 - f);
      if (env) {
        const pt = p.getPointAtLength(L * f);
        const pt2 = p.getPointAtLength(Math.min(L, L * f + 2));
        const a = (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * RAD).toFixed(1);
        env.setAttribute(
          "transform",
          `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${a})`,
        );
        env.style.opacity = f > 0.02 && f < 0.98 ? "1" : "0";
      }
    };

    if (reduced) {
      applyProgress(1);
      return;
    }

    const st = ScrollTrigger.create({
      trigger: box,
      start: "top 85%",
      end: "top 15%",
      scrub: true,
      onUpdate: (self) => applyProgress(self.progress),
    });

    applyProgress(st.progress);

    return () => {
      st.kill();
    };
  }, [reduced]);

  const cleanInstagram = RAW_INSTAGRAM.trim();
  const instagramHandle = cleanInstagram.startsWith("@")
    ? cleanInstagram
    : cleanInstagram
      ? `@${cleanInstagram}`
      : "";
  const instagramUrl = cleanInstagram
    ? `https://instagram.com/${cleanInstagram.replace(/^@/, "")}`
    : "";

  return (
    <div ref={rootRef} className="contato-root">
      <Header />

      {/* Shared SVG drop shadow definition for cotton cards & envelopes */}
      <svg
        width={0}
        height={0}
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          <filter id={sh} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow
              dx={0}
              dy={10}
              stdDeviation={11}
              floodColor="#161513"
              floodOpacity={0.14}
            />
          </filter>
        </defs>
      </svg>

      <main>
        {/* ---------- 1. Editorial Hero ---------- */}
        <section className="cnt-hero" aria-labelledby={`${uid}-hero-title`}>
          <svg
            className="cnt-hero-bg"
            viewBox="0 0 1440 860"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* Dashed illustrated connector leading toward the composer */}
            <path
              className="cnt-dash cnt-march"
              d="M236 762C435 740 628 692 792 582S1100 356 1480 310"
            />
            <path
              className="cnt-dash cnt-march"
              d="M520 900C578 794 662 688 788 598"
            />
            {/* Ink bottle & pen feed line-art at bottom-left */}
            <g className="cnt-line-art">
              <path d="M-30 772H72" className="cnt-tube-o" strokeWidth={22} />
              <path d="M-30 772H72" className="cnt-tube-f" strokeWidth={17} />
              <path
                d="M-30 772H72"
                className="cnt-tube-r"
                strokeWidth={17}
                strokeDasharray="1.4 6"
              />
              <rect
                x={66}
                y={756}
                width={56}
                height={32}
                rx={16}
                className="cnt-f-card"
              />
              <circle cx={82} cy={772} r={1.8} className="cnt-a-ink" />
              <circle cx={89} cy={772} r={1.8} className="cnt-a-ink" />
              <circle cx={96} cy={772} r={1.8} className="cnt-a-ink" />
              <path
                d="M122 772C150 772 160 760 166 740"
                strokeWidth={16}
                className="cnt-tube-o"
              />
              <path
                d="M122 772C150 772 160 760 166 740"
                strokeWidth={12}
                className="cnt-tube-f"
              />
              <g transform="translate(166 736) rotate(-28)">
                <rect
                  x={-10}
                  y={-8}
                  width={20}
                  height={16}
                  rx={4}
                  className="cnt-f-acc"
                />
                <path d="M10 0H62" strokeWidth={9} />
                <path d="M10 0H62" strokeWidth={5.5} stroke="#FAF9F6" />
                <path d="M62 -3.4L72 0L62 3.4Z" className="cnt-a-ink" />
              </g>
            </g>
            <g className="cnt-line-art" transform="translate(300 720)">
              <path
                d="M-40 70V18C-40 6 -30 0 -18 0H18C30 0 40 6 40 18V70Z"
                className="cnt-f-card"
              />
              <path
                d="M-38 70V34C-20 40 -2 28 20 34C30 37 36 36 38 35V70Z"
                className="cnt-f-sec"
                stroke="none"
              />
              <path d="M-40 70V18C-40 6 -30 0 -18 0H18C30 0 40 6 40 18V70" />
              <rect
                x={-16}
                y={-14}
                width={32}
                height={14}
                rx={2}
                className="cnt-f-acc"
              />
              <rect
                x={-26}
                y={42}
                width={52}
                height={20}
                rx={2}
                className="cnt-f-card"
              />
              <path d="M-18 52H18" className="cnt-thin" />
            </g>
            <path
              d="M300 706C300 676 220 690 172 738"
              className="cnt-tube-o"
              strokeWidth={14}
              fill="none"
            />
            <path
              d="M300 706C300 676 220 690 172 738"
              className="cnt-tube-f"
              strokeWidth={10}
              fill="none"
            />
          </svg>

          <div className="cnt-wrap cnt-hero-in">
            <div className="cnt-hero-copy">
              <p className="cnt-kicker hidden md:block">
                RAW Galeria de Arte · Maringá
              </p>
              <h1 id={`${uid}-hero-title`} className="cnt-h1">
                <span>Cada obra começa</span>
                <span>em uma conversa.</span>
              </h1>
              <p className="cnt-hero-sub">
                Atendimento personalizado em Maringá para aquisição de obras
                originais, curadoria para arquitetura e visitas com hora
                marcada.
              </p>
              <div className="cnt-hero-cta">
                <a
                  href="#escrever"
                  onClick={scrollToComposer}
                  className="cnt-btn"
                >
                  Escrever bilhete
                </a>
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cnt-btn cnt-btn-ghost gap-2"
                >
                  <WhatsAppIcon size={16} />
                  Chamar no WhatsApp
                </a>
              </div>
            </div>

            <div className="cnt-hero-stage">
              <svg
                ref={stageRef}
                viewBox="0 -120 760 760"
                role="img"
                aria-label={`Braço articulado escrevendo o bilhete de Jamile Elias. ${HERO_NOTE.greeting} ${HERO_NOTE.body} ${HERO_NOTE.sign}`}
              >
                <g className="cnt-hero-aside">
                  {HERO_ENVELOPES.map((addr, i) => {
                    const lines = addr.split("\n");
                    return (
                      <g
                        key={addr}
                        transform={`translate(${566 - i * 18} ${20 + i * 72}) rotate(${9 - i * 6})`}
                      >
                        <rect
                          width={256}
                          height={166}
                          fill="#FAF9F6"
                          stroke="#C8C4BA"
                          strokeWidth={0.9}
                          filter={`url(#${sh})`}
                        />
                        <rect
                          x={200}
                          y={14}
                          width={38}
                          height={46}
                          fill="#FFFFFF"
                          stroke="#C8C4BA"
                          strokeDasharray="2 2"
                        />
                        <rect
                          x={205}
                          y={19}
                          width={28}
                          height={36}
                          className={i % 2 ? "cnt-f-sec" : "cnt-f-acc"}
                        />
                        <path
                          d="M154 34c8-6 16 6 24 0s16 6 24 0M154 46c8-6 16 6 24 0s16 6 24 0"
                          fill="none"
                          stroke="#161513"
                          strokeOpacity={0.4}
                          strokeWidth={1.1}
                        />
                        <text
                          x={22}
                          y={98}
                          className="cnt-env-title"
                          textRendering="geometricPrecision"
                        >
                          {lines[0]}
                        </text>
                        {lines[1] ? (
                          <text
                            x={22}
                            y={119}
                            className="cnt-env-sub"
                            textRendering="geometricPrecision"
                          >
                            {lines[1]}
                          </text>
                        ) : null}
                        {lines[2] ? (
                          <text
                            x={22}
                            y={138}
                            className="cnt-env-meta"
                            textRendering="geometricPrecision"
                          >
                            {lines[2]}
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                </g>

                <Plotter
                  geo={HERO_GEO}
                  strokes={
                    heroSeen.seen ? heroLayout.strokes : ([] as RawStroke[])
                  }
                  ink="#1D3557"
                  width={1.75}
                  rate={heroLayout.size * PACES.ritmo}
                  active={heroSeen.now}
                  reduced={reduced}
                  paper={
                    <g transform="translate(-44 152)">
                      <g filter={`url(#${sh})`}>
                        <path
                          d="M0 0L205 -126L410 0Z"
                          fill="#EFECE4"
                          stroke="#C8C4BA"
                          strokeWidth={1}
                        />
                        <rect width={410} height={258} fill="#E6E2D8" />
                      </g>
                      <rect
                        x={22}
                        y={-208}
                        width={366}
                        height={338}
                        fill="#FAF9F6"
                        stroke="#C8C4BA"
                        strokeWidth={0.9}
                      />
                      <rect
                        x={32}
                        y={-198}
                        width={346}
                        height={318}
                        fill="none"
                        stroke="#161513"
                        strokeWidth={1.6}
                      />
                      <text
                        x={205}
                        y={-170}
                        textAnchor="middle"
                        className="cnt-letterhead"
                      >
                        RAW GALERIA DE ARTE
                      </text>
                    </g>
                  }
                  over={
                    <g transform="translate(-44 152)">
                      <path
                        d="M0 78L205 168L410 78V258H0Z"
                        fill="#FAF9F6"
                        stroke="#C8C4BA"
                        strokeWidth={1}
                      />
                      <path
                        d="M0 258L170 150M410 258L240 150"
                        fill="none"
                        stroke="#C8C4BA"
                        strokeWidth={1}
                      />
                      <text
                        x={205}
                        y={228}
                        textAnchor="middle"
                        className="cnt-smallcaps"
                      >
                        MARINGÁ · PARANÁ · ATENDIMENTO PERSONALIZADO
                      </text>
                    </g>
                  }
                />

                {/* Propped minimalist RAW stationery card */}
                <g
                  className="cnt-hero-propped"
                  transform="translate(446 412) rotate(8)"
                  filter={`url(#${sh})`}
                >
                  <g transform="scale(0.8)">
                    <ReasonCardArt id="visita" />
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </section>

        {/* ---------- 2. Interactive Handwritten Note Composer (#escrever) ---------- */}
        <section
          id="escrever"
          className="cnt-write"
          aria-labelledby={`${uid}-we-title`}
        >
          <div className="cnt-wrap">
            <div className="cnt-write-head">
              <p className="cnt-eyebrow">Você digita,</p>
              <h2 id={`${uid}-we-title`} className="cnt-sr">
                Você digita, a tinta escreve.
              </h2>
              <svg
                ref={weRef}
                className="cnt-wewrite"
                viewBox="-130 -60 880 280"
                aria-hidden="true"
              >
                <Plotter
                  geo={WE_GEO}
                  strokes={weStrokes}
                  ink="#161513"
                  width={2.5}
                  rate={82 * 9}
                  active={weSeen.now}
                  reduced={reduced}
                />
              </svg>
              <p className="cnt-lede">
                Escolha o assunto, escreva seu bilhete e envie direto para o
                WhatsApp da galeria.
              </p>
            </div>

            <div className="cnt-composer">
              {/* Left panel: clean RAW stationery clipboard */}
              <div className="cnt-pad-panel">
                <div className="cnt-pad-top">
                  <b>Novo bilhete</b>
                  <span>Papel algodão</span>
                </div>

                <div className="cnt-legend" id={`${uid}-motivo`}>
                  <span>Motivo</span>
                  <span>{activeReason.shortLabel}</span>
                </div>
                <div
                  className="cnt-reasons"
                  role="radiogroup"
                  aria-labelledby={`${uid}-motivo`}
                >
                  {RAW_REASONS.map((reason) => (
                    <button
                      key={reason.id}
                      type="button"
                      role="radio"
                      aria-checked={reasonId === reason.id}
                      className="cnt-reason"
                      onClick={() => handleReasonSelect(reason.id)}
                    >
                      <span className="cnt-reason-thumb" aria-hidden="true">
                        <svg viewBox="0 0 350 250">
                          <ReasonCardArt id={reason.id} />
                        </svg>
                      </span>
                      <span className="cnt-reason-label">{reason.label}</span>
                    </button>
                  ))}
                </div>

                <label className="cnt-field">
                  <span>Saudação</span>
                  <input
                    type="text"
                    className="cnt-input"
                    value={greeting}
                    maxLength={44}
                    onChange={(e) => setGreeting(e.target.value)}
                    placeholder="Olá, Jamile"
                  />
                </label>

                <label className="cnt-field">
                  <span>
                    Sua mensagem
                    <i
                      className="cnt-count"
                      data-near={
                        message.length > MAX_MESSAGE_LENGTH * 0.88
                          ? ""
                          : undefined
                      }
                    >
                      {message.length}/{MAX_MESSAGE_LENGTH}
                    </i>
                  </span>
                  <textarea
                    className="cnt-input"
                    value={message}
                    maxLength={MAX_MESSAGE_LENGTH}
                    rows={4}
                    onChange={(e) => {
                      setUserEditedMessage(true);
                      setMessage(e.target.value);
                    }}
                    placeholder="Conte qual obra, formato ou espaço você tem em mente."
                  />
                </label>

                <label className="cnt-field">
                  <span>Assinatura</span>
                  <input
                    type="text"
                    className="cnt-input"
                    value={signature}
                    maxLength={44}
                    onChange={(e) => setSignature(e.target.value)}
                    placeholder="Seu nome ou escritório"
                  />
                </label>

                <div className="cnt-legend" id={`${uid}-caligrafia`}>
                  <span>Caligrafia</span>
                </div>
                <div
                  className="cnt-opts"
                  role="radiogroup"
                  aria-labelledby={`${uid}-caligrafia`}
                >
                  {RAW_HANDS.map((h) => {
                    const pv = handPreview(h.id);
                    return (
                      <button
                        key={h.id}
                        type="button"
                        role="radio"
                        aria-checked={hand === h.id}
                        className="cnt-chip"
                        onClick={() => setHand(h.id)}
                      >
                        <svg
                          viewBox={`-2 -4 ${pv.width + 6} 40`}
                          aria-hidden="true"
                        >
                          <path
                            d={joinStrokes(pv.strokes)}
                            className="cnt-stroke"
                            stroke="currentColor"
                            strokeWidth={1.6}
                          />
                        </svg>
                        {h.label}
                      </button>
                    );
                  })}
                </div>

                <div className="cnt-legend" id={`${uid}-tinta`}>
                  <span>Tinta</span>
                </div>
                <div
                  className="cnt-ink-row"
                  role="radiogroup"
                  aria-labelledby={`${uid}-tinta`}
                >
                  {RAW_INKS.map((ink) => (
                    <button
                      key={ink.id}
                      type="button"
                      role="radio"
                      aria-checked={inkId === ink.id}
                      aria-label={`Tinta ${ink.label}`}
                      className="cnt-swatch"
                      onClick={() => setInkId(ink.id)}
                    >
                      <i style={{ background: ink.hex }} />
                    </button>
                  ))}
                  <span className="cnt-ink-name">{activeInk.label}</span>
                </div>
              </div>

              {/* Right live canvas with articulated pen arm */}
              <div className="cnt-desk">
                <div className="cnt-stage-wrap">
                  <svg
                    ref={deskRef}
                    className="cnt-stage"
                    viewBox="0 0 720 600"
                    role="img"
                    aria-label={`Prévia manuscrita do bilhete sobre ${activeReason.label}. ${greeting} ${message} ${signature}`}
                  >
                    <g
                      transform="translate(26 70) rotate(-9) scale(0.6)"
                      filter={`url(#${sh})`}
                    >
                      <ReasonCardArt id={activeReason.id} />
                    </g>
                    <Plotter
                      geo={DESK_GEO}
                      strokes={deskStrokes}
                      ink={activeInk.hex}
                      width={Math.max(
                        1.45,
                        Math.min(2.35, deskLayout.size * 0.082),
                      )}
                      rate={deskLayout.size * PACES[pace]}
                      active={deskSeen.now}
                      reduced={reduced}
                      epoch={epoch}
                      onTick={onDeskTick}
                      paper={
                        <g transform="translate(-118 -178)">
                          <g filter={`url(#${sh})`}>
                            <rect
                              x={70}
                              y={130}
                              width={580}
                              height={410}
                              rx={2}
                              fill="#FAF9F6"
                              stroke="#C8C4BA"
                              strokeWidth={0.9}
                            />
                          </g>
                          <rect
                            x={84}
                            y={144}
                            width={552}
                            height={382}
                            fill="none"
                            stroke="#C8C4BA"
                            strokeOpacity={0.55}
                            strokeWidth={0.9}
                          />
                        </g>
                      }
                    />
                  </svg>
                </div>

                <div className="cnt-status">
                  <div className="cnt-meter" aria-live="off">
                    <div className="cnt-meter-top">
                      <b
                        ref={(el) => {
                          pctRef.current = el;
                        }}
                      >
                        Escrevendo
                      </b>
                      <span>
                        {secs >= 60
                          ? `cerca de ${Math.floor(secs / 60)} min ${secs % 60} s à mão`
                          : `cerca de ${secs} s à mão`}
                      </span>
                    </div>
                    <div className="cnt-bar">
                      <i
                        ref={(el) => {
                          barRef.current = el;
                        }}
                      />
                    </div>
                  </div>

                  <div
                    className="cnt-seg"
                    role="radiogroup"
                    aria-label="Velocidade da caneta"
                  >
                    {(
                      [
                        { id: "lento", label: "Lento" },
                        { id: "ritmo", label: "Ritmo" },
                        { id: "rapido", label: "Rápido" },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={pace === p.id}
                        onClick={() => setPace(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cnt-actions">
                  <a
                    href={composerWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cnt-btn cnt-btn-wa"
                  >
                    <WhatsAppIcon size={16} />
                    Enviar pelo WhatsApp
                  </a>
                  <button
                    type="button"
                    className="cnt-btn cnt-btn-ghost"
                    onClick={handleCopyText}
                  >
                    <CopyIcon size={15} />
                    {copied ? "Texto copiado" : "Copiar texto"}
                  </button>
                  <button
                    type="button"
                    className="cnt-btn cnt-btn-ghost"
                    onClick={() => setEpoch((n) => n + 1)}
                  >
                    Reescrever
                  </button>
                </div>

                <p className="cnt-feedback" aria-live="polite">
                  {copied
                    ? "Bilhete copiado para a área de transferência."
                    : ""}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- 3. 3-Step Illustrated Process ---------- */}
        <section
          className="cnt-sec cnt-how"
          aria-labelledby={`${uid}-how-title`}
        >
          <div className="cnt-wrap">
            <div className="cnt-sec-head cnt-rv">
              <h2 id={`${uid}-how-title`} className="cnt-h2 cnt-up">
                Do primeiro traço à obra no seu espaço.
              </h2>
              <p className="cnt-lede cnt-up">
                Cada atendimento é conduzido diretamente pela galeria em
                Maringá, do primeiro contato à entrega final.
              </p>
            </div>

            <div ref={howRef} className="cnt-steps">
              <svg
                className="cnt-path"
                viewBox="0 0 1200 220"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <mask
                    id={`${uid}-pm`}
                    maskUnits="userSpaceOnUse"
                    x={-50}
                    y={-100}
                    width={1300}
                    height={400}
                  >
                    <path
                      ref={howMask}
                      d="M150 92C260 20 330 20 400 74S560 150 620 92S760 0 810 70S960 140 1080 60"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={12}
                      pathLength={1}
                      strokeDasharray="1 1"
                      strokeDashoffset={1}
                    />
                  </mask>
                </defs>
                <path
                  ref={howPath}
                  d="M150 92C260 20 330 20 400 74S560 150 620 92S760 0 810 70S960 140 1080 60"
                  className="cnt-dash"
                  mask={`url(#${uid}-pm)`}
                  vectorEffect="non-scaling-stroke"
                />
                <g ref={howEnv} style={{ opacity: 0 }}>
                  <g
                    transform="translate(-14 -10)"
                    className="cnt-line-art"
                    strokeWidth={1.6}
                  >
                    <rect
                      width={28}
                      height={20}
                      rx={1.5}
                      className="cnt-f-card"
                    />
                    <path d="M0 1l14 10 14-10" />
                  </g>
                </g>
              </svg>

              {PROCESS_STEPS.map((step, i) => (
                <div key={step.number} className="cnt-step cnt-rv">
                  <svg
                    className="cnt-step-art cnt-up"
                    viewBox="0 0 240 170"
                    aria-hidden="true"
                  >
                    <StepArt i={i} />
                  </svg>
                  <div className="cnt-up">
                    <p className="cnt-step-n">{step.number}</p>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- 4. Dark High-Contrast WhatsApp Strip ---------- */}
        <section className="cnt-dark" aria-labelledby={`${uid}-dark-title`}>
          <div className="cnt-wrap">
            <div className="cnt-dark-in">
              <div className="cnt-rv">
                <svg
                  className="cnt-dark-script"
                  viewBox="0 0 460 112"
                  aria-hidden="true"
                >
                  <Script
                    text="escreva para nós"
                    hand="script"
                    size={74}
                    x={0}
                    y={4}
                    color="#F4F3EF"
                    sw={3.6}
                    draw={!reduced}
                    pace={12}
                  />
                </svg>
                <h2 id={`${uid}-dark-title`} className="cnt-h2 cnt-up">
                  <span>Prefere ir direto</span>
                  <span>ao WhatsApp?</span>
                </h2>
                <p className="cnt-dark-sub cnt-up">
                  Converse agora com a RAW para consultar disponibilidade de
                  obras, valores ou agendar sua visita em Maringá.
                </p>
              </div>

              <div className="cnt-dark-right cnt-rv">
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cnt-btn cnt-btn-light cnt-up gap-2"
                >
                  <WhatsAppIcon size={16} />
                  Conversar no WhatsApp
                </a>
              </div>
            </div>

            <div className="cnt-dark-meta">
              <span>{RAW_ADDRESS}</span>
              <span className="cnt-dot" aria-hidden="true">
                ·
              </span>
              <span>{RAW_CITY}</span>
              <span className="cnt-dot" aria-hidden="true">
                ·
              </span>
              <span>{RAW_SCHEDULE}</span>
              {RAW_EMAIL.trim() ? (
                <>
                  <span className="cnt-dot" aria-hidden="true">
                    ·
                  </span>
                  <a href={`mailto:${RAW_EMAIL.trim()}`}>{RAW_EMAIL.trim()}</a>
                </>
              ) : null}
              {instagramHandle ? (
                <>
                  <span className="cnt-dot" aria-hidden="true">
                    ·
                  </span>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {instagramHandle}
                  </a>
                </>
              ) : null}
            </div>
            <footer className="cnt-footer border-t border-white/10">
              <span>© 2026 RAW GALERIA DE ARTE</span>
              <nav aria-label="Navegação do rodapé" className="cnt-footer-nav">
                <Link href="/">Início</Link>
                <Link href="/galeria">A Galeria</Link>
                <Link href="/acervo">Acervo</Link>
                <Link href="/eventos">Eventos</Link>
              </nav>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
