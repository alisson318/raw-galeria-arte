"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Work = {
  src: string;
  title: string;
  artist: string;
  note: string;
  ratio: number;
  mobile: boolean;
  focus?: string;
  zoom?: number;
};

const WORKS: Work[] = [
  { src: "/assets/acervo/spikes-formas.png", title: "Spikes", artist: "Jamile Elias", note: "Acrílica · 38 × 52 cm", ratio: 352 / 422, mobile: false },
  { src: "/assets/acervo/aura-quadriptico.png", title: "Aura Quadríptico", artist: "Elvio Nobrega", note: "Aquarela · 28,5 × 37,5 cm", ratio: 393 / 530, mobile: true },
  { src: "/assets/galeria-6.jpeg", title: "Relevo dourado", artist: "Vista da sala principal", note: "Rua José do Patrocínio, 558", ratio: 0.3, mobile: false, focus: "40% 37%", zoom: 2 },
  { src: "/assets/acervo/cubo-blue.png", title: "Cubo Blue", artist: "Tatá Menotti", note: "Acrílica · 70 × 90 cm", ratio: 322 / 476, mobile: true },
  { src: "/assets/acervo/olhos-1.png", title: "Olhos I", artist: "Jamile Elias", note: "Acrílica · 45 × 45 cm", ratio: 343 / 348, mobile: true },
  { src: "/assets/acervo/orange-ball.png", title: "Orange Ball", artist: "Jamile Elias", note: "Acrílica e assemblagem · 31 × 31 cm", ratio: 427 / 422, mobile: true },
  { src: "/assets/acervo/silencio-azul.png", title: "Silêncio Azul", artist: "Cibelle Amendola", note: "Colagem · 53 × 63 cm", ratio: 430 / 510, mobile: true },
  { src: "/assets/acervo/entre-ondas.png", title: "Entre Ondas", artist: "Cibelle Amendola", note: "Colagem · 39 × 45 cm", ratio: 402 / 463, mobile: false },
  { src: "/assets/acervo/verte-pantone.png", title: "Verte", artist: "Tatá Menotti", note: "Acrílica e minerais · 60 × 80 cm", ratio: 358 / 533, mobile: false },
];

const CENTER = 4;
const REDUCED = "(prefers-reduced-motion: reduce)";
const MOBILE = "(max-width: 767px)";
const FINE = "(hover: hover) and (pointer: fine)";

const VEIL_FULL = "M0 0 H100 V100 Q50 100 0 100 Z";
const VEIL_SAG = "M0 0 H100 V46 Q50 96 0 46 Z";
const VEIL_GONE = "M0 0 H100 V0 Q50 0 0 0 Z";

type Slot = { x: number; y: number; rotation: number; width: number; height: number; zIndex: number };

function arcLayout(stage: HTMLElement, copy: HTMLElement, ratios: number[], mobile: boolean) {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const n = ratios.length;
  const cx = W / 2;
  let cy: number;
  let rx: number;
  let ry: number;
  let h: number;
  let spread: number;

  if (mobile) {
    h = gsap.utils.clamp(110, 160, W * 0.37);
    spread = 62;
    const top = copy.offsetTop + copy.offsetHeight + 52 + h * 0.5;
    const bottom = H - h * 0.5 - 28;
    ry = Math.max((bottom - top) / (1 - Math.cos((spread * Math.PI) / 180)), h);
    cy = bottom - ry;
    rx = W * 0.5;
  } else {
    h = gsap.utils.clamp(150, 250, H * 0.25);
    cy = H * 0.3;
    rx = Math.min(W * 0.4, 660);
    ry = H - cy - h * 0.5 - 40;
    spread = 78;
  }

  const max = (spread * Math.PI) / 180;
  const slots: Slot[] = ratios.map((ratio, i) => {
    const t = -max + (2 * max * i) / (n - 1);
    const height = h * (1 - 0.24 * (Math.abs(t) / max));
    return {
      x: cx + rx * Math.sin(t),
      y: cy + ry * Math.cos(t),
      rotation: ((Math.atan2(-ry * Math.sin(t), rx * Math.cos(t)) * 180) / Math.PI) * (mobile ? 0.32 : 0.55),
      width: height * ratio,
      height,
      zIndex: n - Math.round(Math.abs(i - (n - 1) / 2)),
    };
  });

  return { W, H, cx, cy, deckY: mobile ? cy + ry * 0.82 : H * 0.66, slots };
}

export default function GaleriaHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const shown = WORKS[active ?? CENTER];

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const stage = q(".g-stage")[0] as HTMLElement;
      const copy = q(".g-hero__copy")[0] as HTMLElement;
      const arc = q(".g-arc")[0] as HTMLElement;
      const pan = q(".g-arc__pan")[0] as HTMLElement;
      const light = q(".g-stage__light")[0] as HTMLElement;
      const allCards = q(".g-card") as HTMLElement[];
      const reduce = window.matchMedia(REDUCED).matches;
      const mobileMq = window.matchMedia(MOBILE);

      let cards: HTMLElement[] = [];
      let slots: Slot[] = [];

      const measure = () => {
        const mobile = mobileMq.matches;
        cards = allCards.filter((card) => !mobile || card.dataset.mobile === "true");
        const geo = arcLayout(stage, copy, cards.map((card) => Number(card.dataset.ratio)), mobile);
        slots = geo.slots;
        gsap.set(arc, { transformOrigin: `${geo.cx}px ${geo.cy}px` });
        cards.forEach((card, i) => gsap.set(card, { width: slots[i].width, height: slots[i].height, zIndex: slots[i].zIndex }));
        return geo;
      };

      const settle = () => {
        cards.forEach((card, i) =>
          gsap.set(card, { x: slots[i].x, y: slots[i].y, rotation: slots[i].rotation, scale: 1, opacity: 1, xPercent: -50, yPercent: -50 }),
        );
      };

      const geo = measure();
      gsap.set(light, { x: geo.cx, y: geo.H * 0.42 });
      let intro: gsap.core.Timeline | null = null;

      if (reduce) {
        settle();
        section.dataset.intro = "done";
      } else {
        const mid = (cards.length - 1) / 2;
        gsap.set(cards, {
          xPercent: -50,
          yPercent: -50,
          x: (i: number) => geo.cx + (i - mid) * 7,
          y: geo.deckY + 90,
          rotation: (i: number) => (i - mid) * 2.6,
          scale: 0.8,
          opacity: 0,
        });

        intro = gsap
          .timeline({ delay: 0.15, onComplete: () => (section.dataset.intro = "done") })
          .to(q(".g-veil__mark"), { opacity: 0, y: -10, duration: 0.45, ease: "power2.in" }, 0)
          .to(q(".g-veil__sheet--front"), { attr: { d: VEIL_SAG }, duration: 0.55, ease: "power2.in" }, 0.2)
          .to(q(".g-veil__sheet--front"), { attr: { d: VEIL_GONE }, duration: 0.6, ease: "power3.out" }, 0.75)
          .to(q(".g-veil__sheet--back"), { attr: { d: VEIL_SAG }, duration: 0.55, ease: "power2.in" }, 0.36)
          .to(q(".g-veil__sheet--back"), { attr: { d: VEIL_GONE }, duration: 0.65, ease: "power3.out" }, 0.91)
          .set(q(".g-veil"), { autoAlpha: 0 })
          .to(cards, { y: geo.deckY, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.045 }, 0.7)
          .to(
            cards,
            {
              x: (i: number) => slots[i].x,
              y: (i: number) => slots[i].y,
              rotation: (i: number) => slots[i].rotation,
              scale: 1,
              duration: 1.5,
              ease: "expo.inOut",
              stagger: { each: 0.04, from: "center" },
            },
            1.45,
          )
          .fromTo(q(".g-hero__eyebrow"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 1.05)
          .fromTo(q(".g-hero__line"), { y: 0, yPercent: 108 }, { y: 0, yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 1.15)
          .fromTo(q(".g-hero__actions"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 1.7)
          .fromTo(q(".g-hero__sub, .g-hero__label"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 2.2);
      }

      let frame = 0;
      let size = `${geo.W}x${geo.H}`;
      const ro = new ResizeObserver(() => {
        if (`${stage.clientWidth}x${stage.clientHeight}` === size) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          size = `${stage.clientWidth}x${stage.clientHeight}`;
          intro?.progress(1);
          measure();
          settle();
        });
      });
      ro.observe(stage);

      if (reduce) {
        return () => {
          ro.disconnect();
          cancelAnimationFrame(frame);
        };
      }

      gsap
        .timeline({ scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: 0.8 } })
        .to(arc, { rotation: -9, y: () => -stage.clientHeight * 0.1, ease: "none" }, 0)
        .to(copy, { y: () => -stage.clientHeight * 0.18, opacity: 0.15, ease: "none" }, 0);

      const mm = gsap.matchMedia();

      mm.add(FINE, () => {
        const panX = gsap.quickTo(pan, "x", { duration: 1, ease: "power3" });
        const panY = gsap.quickTo(pan, "y", { duration: 1, ease: "power3" });
        const lightX = gsap.quickTo(light, "x", { duration: 0.7, ease: "power3" });
        const lightY = gsap.quickTo(light, "y", { duration: 0.7, ease: "power3" });
        const tilts = allCards.map((card) => {
          const tilt = card.querySelector(".g-card__tilt");
          return {
            card,
            rx: gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3" }),
            ry: gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3" }),
          };
        });

        const onMove = (event: PointerEvent) => {
          const box = stage.getBoundingClientRect();
          const px = event.clientX - box.left;
          const py = event.clientY - box.top;
          const nx = px / box.width - 0.5;
          const ny = py / box.height - 0.5;
          panX(-nx * 28);
          panY(-ny * 18);
          lightX(px);
          lightY(py);
          tilts.forEach((tilt) => {
            const i = cards.indexOf(tilt.card);
            if (i < 0) return;
            tilt.ry(gsap.utils.clamp(-16, 16, ((px - slots[i].x) / box.width) * 34));
            tilt.rx(gsap.utils.clamp(-12, 12, -((py - slots[i].y) / box.height) * 26));
          });
        };

        const onLeave = () => {
          panX(0);
          panY(0);
          tilts.forEach((tilt) => {
            tilt.rx(0);
            tilt.ry(0);
          });
        };

        stage.addEventListener("pointermove", onMove);
        stage.addEventListener("pointerleave", onLeave);
        return () => {
          stage.removeEventListener("pointermove", onMove);
          stage.removeEventListener("pointerleave", onLeave);
        };
      });

      mm.add(`not all and ${FINE}`, () => {
        allCards.forEach((card, i) => {
          gsap.to(card.querySelector(".g-card__tilt"), {
            y: i % 2 ? 7 : -7,
            rotation: i % 2 ? 1.2 : -1.2,
            duration: 2.6 + (i % 3) * 0.45,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: 2.6,
          });
        });
        gsap.to(light, { x: () => stage.clientWidth * 0.7, duration: 7, ease: "sine.inOut", repeat: -1, yoyo: true });
      });

      return () => {
        ro.disconnect();
        cancelAnimationFrame(frame);
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  const lift = (card: HTMLElement, index: number) => {
    setActive(index);
    if (window.matchMedia(REDUCED).matches) return;
    card.closest(".g-stage")?.classList.add("is-focusing");
    card.classList.add("is-focus");
    gsap.to(card.querySelector(".g-card__tilt"), { z: 70, duration: 0.6, ease: "power3.out", overwrite: "auto" });
  };

  const drop = (card: HTMLElement) => {
    card.closest(".g-stage")?.classList.remove("is-focusing");
    card.classList.remove("is-focus");
    gsap.to(card.querySelector(".g-card__tilt"), { z: 0, duration: 0.7, ease: "power3.out", overwrite: "auto" });
  };

  return (
    <section
      ref={sectionRef}
      className="g-hero"
      data-intro="pending"
      data-nav-tone="dark"
      aria-labelledby="galeria-hero-title"
    >
      <div className="g-stage">
        <span className="g-stage__light" aria-hidden="true" />

        <div className="g-hero__copy">
          <p className="g-meta g-hero__eyebrow">A Galeria · Maringá, PR</p>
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
          <div className="g-hero__actions">
            <Link href="/acervo" className="g-cta g-cta--solid">
              <span>Explorar o acervo</span>
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </Link>
            <a href="#contato" className="g-cta g-cta--ghost">
              <span>Agendar uma visita</span>
            </a>
          </div>
        </div>

        <div className="g-arc">
          <div className="g-arc__pan">
            {WORKS.map((work, index) => (
              <Link
                key={work.src}
                href="/acervo"
                className="g-card"
                data-mobile={work.mobile}
                data-ratio={work.ratio}
                aria-label={`${work.title}, ${work.artist}. Ver no acervo`}
                onPointerEnter={(event) => lift(event.currentTarget, index)}
                onPointerLeave={(event) => drop(event.currentTarget)}
                onFocus={(event) => lift(event.currentTarget, index)}
                onBlur={(event) => drop(event.currentTarget)}
              >
                <span className="g-card__tilt">
                  <span
                    className="g-card__canvas"
                    style={{ "--focus": work.focus ?? "50% 50%", "--zoom": work.zoom ?? 1 } as CSSProperties}
                  >
                    <Image
                      src={work.src}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 34vw, 260px"
                      loading="eager"
                      fetchPriority={index === CENTER ? "high" : "auto"}
                      draggable={false}
                    />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <aside className="g-hero__label" aria-live="polite">
          <p className="g-meta">
            Em exposição · {String((active ?? CENTER) + 1).padStart(2, "0")} / {String(WORKS.length).padStart(2, "0")}
          </p>
          <p className="g-hero__label-title">{shown.title}</p>
          <p className="g-meta">
            {shown.artist} · {shown.note}
          </p>
        </aside>
      </div>

      <p className="g-hero__sub">
        Fundada pela artista Jamile Elias, a RAW reúne nomes consagrados e novas vozes da arte contemporânea brasileira,
        com curadoria sob medida para arquitetos, designers de interiores e colecionadores.
      </p>

      <div className="g-veil" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className="g-veil__sheet g-veil__sheet--back" d={VEIL_FULL} />
          <path className="g-veil__sheet g-veil__sheet--front" d={VEIL_FULL} />
        </svg>
        <p className="g-meta g-veil__mark">RAW Galeria de Arte · Maringá</p>
      </div>
    </section>
  );
}
