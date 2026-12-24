"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AsciiArt } from "./ascii-art";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const VIDEO_SRC =
  "https://www.youtube.com/embed/6myXvhOb8J0?autoplay=1&controls=1&rel=0&modestbranding=1";

export default function Experience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  useGSAP(
    () => {
      const content = contentRef.current;
      if (!content) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        gsap.set(content, { y: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        content,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        },
      );
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "bottom bottom",
        end: "+=150%",
        pin: true,
        pinSpacing: false,
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-black text-white min-h-screen"
    >
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-40 pointer-events-none overflow-hidden">
        <AsciiArt className="h-full w-full" />
      </div>
      <div
        ref={contentRef}
        className="relative z-10 w-full max-w-5xl mx-auto px-6 flex flex-col items-center justify-center text-center h-full pt-24 pb-32"
        style={{ opacity: 0, transform: "translate3d(0, 40px, 0)" }}
      >
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-white mb-12 tracking-wide">
          O Toque que Redefine o Espaço.
        </h2>

        <div className="relative w-full max-w-[320px] md:max-w-[380px] aspect-[9/16] border border-white/15 shadow-[0_0_45px_rgba(255,255,255,0.07)] rounded-2xl overflow-hidden">
          {!isVideoPlaying ? (
            <div
              className="relative w-full h-full cursor-pointer group"
              onClick={() => setIsVideoPlaying(true)}
            >
              <Image
                alt="Capa do vídeo"
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                fill
                src="/assets/capa-video-ambientacao-v3.webp"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/10">
                <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                  <svg
                    className="w-8 h-8 text-white ml-1"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </div>
          ) : (
            <iframe
              className="w-full h-full absolute inset-0 object-cover"
              src={VIDEO_SRC}
              title="Video RAW Galeria"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          )}
        </div>
      </div>
    </section>
  );
}
