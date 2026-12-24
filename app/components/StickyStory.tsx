"use client";

import React, { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type StoryItem = {
  title: string;
  description: string;
  cta: string;
  href: string;
  image: string;
};

const storyData: StoryItem[] = [
  {
    title: "Ela dá alma, identidade e um novo significado ao ambiente.",
    description:
      "Acreditamos que uma obra vai muito além da contemplação; ela é a essência do lugar em que vivemos. Na Raw Galeria de Arte, criamos um refúgio intimista em Maringá para que você sinta como a peça certa dialoga com o espaço ao seu redor, elevando a sua forma de morar e conviver.",
    cta: "SOBRE A GALERIA",
    href: "#inicio",
    image: "/assets/story-1.webp",
  },

  {
    title: "Curadoria que transcende fronteiras e impacta.",
    description:
      "Nosso acervo reúne a força de talentos consagrados e novas vozes da arte contemporânea brasileira. Cada peça é rigorosamente selecionada por sua originalidade e técnica, garantindo que você encontre obras que realmente preencham o olhar e despertem emoções.",
    cta: "EXPLORAR OBRAS",
    href: "#acervo",
    image: "/assets/story-2.webp",
  },
  {
    title: "A peça única para projetos que exigem personalidade.",
    description:
      "Somos o hub ideal para colecionadores, arquitetos e designers de interiores. Oferecemos curadoria especializada para conectar a obra perfeita ao seu projeto, levando sofisticação, exclusividade e muita identidade para ambientes residenciais e corporativos.",
    cta: "FALE COM A CURADORIA",
    href: "/contato",
    image: "/assets/story-3.webp",
  },
];

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

export default function StickyStory() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const contentRefsRef = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefsRef = useRef<(HTMLDivElement | null)[]>([]);

  const items = storyData;
  const contentEnterYPercent = 2;
  const contentExitYPercent = -2;
  const contentTransitionDuration = 0.9;
  const contentDelay = 0.35;
  const stepGap = 2;
  const enableImageScaleFlow = true;
  const initialImageScale = 1.5;
  const activeImageScale = 1.2;
  const exitImageScale = 1;
  const bgColor = "#000000";

  useLayoutEffect(() => {
    if (!sectionRef.current || !stickyRef.current || !items.length) {
      return;
    }

    const reducedMotion = prefersReducedMotion();

    const context = gsap.context(() => {
      const contents = contentRefsRef.current;
      const images = imageRefsRef.current;

      contents.forEach((content, index) => {
        gsap.set(content, {
          autoAlpha: index === 0 ? 1 : 0,
          yPercent: index === 0 ? 0 : contentEnterYPercent,
          zIndex: items.length - index,
        });
      });

      images.forEach((image, index) => {
        gsap.set(image, {
          autoAlpha: reducedMotion ? (index === 0 ? 1 : 0) : 1,
          zIndex: items.length - index,
          clipPath: "inset(0% 0% 0% 0%)",
          scale: reducedMotion
            ? 1
            : enableImageScaleFlow
              ? index === 0
                ? activeImageScale
                : initialImageScale
              : 1,
          transformOrigin: "center center",
        });
      });

      const totalTimelineDuration = Math.max(1, (items.length - 1) * stepGap);
      const snapValues =
        items.length > 1
          ? Array.from(
              { length: items.length },
              (_, index) => index / (items.length - 1),
            )
          : [0];

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          snap:
            items.length > 1
              ? {
                  snapTo: snapValues,
                  duration: { min: 0.2, max: 0.5 },
                  ease: "power2.inOut",
                  delay: 0,
                  inertia: false,
                }
              : undefined,
        },
      });

      items.forEach((_, index) => {
        if (index === items.length - 1) return;

        const currentContent = contents[index];
        const nextContent = contents[index + 1];
        const currentImage = images[index];
        const nextImage = images[index + 1];
        const stepStart = index * stepGap;
        const nextContentStart =
          stepStart + contentTransitionDuration + contentDelay;

        timeline
          .to(
            currentContent,
            {
              autoAlpha: 0,
              yPercent: contentExitYPercent,
              duration: contentTransitionDuration,
              ease: "power2.inOut",
            },
            stepStart,
          )
          .fromTo(
            nextContent,
            {
              autoAlpha: 0,
              yPercent: contentEnterYPercent,
            },
            {
              autoAlpha: 1,
              yPercent: 0,
              duration: contentTransitionDuration,
              ease: "power2.inOut",
            },
            nextContentStart,
          )
          .to(
            currentImage,
            reducedMotion
              ? { autoAlpha: 0, duration: stepGap, ease: "none" }
              : {
                  clipPath: "inset(0% 0% 100% 0%)",
                  scale: enableImageScaleFlow ? exitImageScale : 1,
                  duration: stepGap,
                  ease: "none",
                },
            stepStart,
          );

        if (reducedMotion) {
          timeline.to(
            nextImage,
            { autoAlpha: 1, duration: stepGap, ease: "none" },
            stepStart,
          );
        } else if (enableImageScaleFlow) {
          timeline.to(
            nextImage,
            {
              scale: activeImageScale,
              duration: stepGap,
              ease: "none",
            },
            stepStart,
          );
        }
      });

      timeline.duration(totalTimelineDuration);
      ScrollTrigger.refresh();
    }, sectionRef);

    return () => context.revert();
  }, [items]);

  return (
    <section
      ref={sectionRef}
      className="relative flex w-full justify-between bg-black text-white"
      style={{ height: `${items.length * 100}vh` }}
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex h-screen w-full justify-between max-[1025px]:h-screen max-[1025px]:flex-col-reverse max-[1025px]:justify-start max-[1025px]:px-[5vw] max-md:px-[6vw]"
      >
        <div
          className="relative h-full w-[42%] max-[1025px]:h-[55%] max-[1025px]:w-full"
          style={{ backgroundColor: bgColor }}
        >
          {items.map((item, index) => (
            <div
              key={`content-${index}`}
              ref={(element) => {
                contentRefsRef.current[index] = element;
              }}
              className="absolute inset-0 h-full w-full pt-40 opacity-0 max-[1025px]:pt-32 max-md:pt-28"
            >
              <div className="mx-auto flex w-full max-w-md flex-col justify-center px-6 lg:max-w-xl lg:px-12">
                <h2 className="mb-6 font-serif text-3xl leading-[1.2] tracking-tight text-white lg:text-4xl xl:text-5xl">
                  {item.title}
                </h2>

                <p className="mb-10 text-base font-light leading-relaxed text-zinc-400 lg:text-lg xl:text-xl">
                  {item.description}
                </p>

                <Link
                  href={item.href}
                  className="group inline-flex w-fit items-center gap-2 text-xs font-light uppercase tracking-[0.28em] text-white underline underline-offset-8 transition-opacity hover:opacity-70"
                >
                  {item.cta}
                  <span
                    aria-hidden
                    className="inline-block transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="relative h-full w-1/2 overflow-hidden max-[1025px]:mt-[7vh] max-[1025px]:h-[37%] max-[1025px]:w-full max-[1025px]:rounded-[3.5vw]">
          {items.map((item, index) => (
            <div
              key={`image-${index}`}
              ref={(element) => {
                imageRefsRef.current[index] = element;
              }}
              className="absolute inset-0 h-full w-full opacity-0"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                unoptimized
                sizes="(max-width: 1025px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
