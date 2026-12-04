"use client";

import InkHeadline from "@/components/ui/ink-headline";
import HeroLineArtCanvas from "./HeroLineArtCanvas";

export default function Hero() {
  return (
    <section
      id="inicio"
      className="relative min-h-screen w-full overflow-hidden bg-[#000000]"
    >
      <HeroLineArtCanvas
        src="/assets/hero-faces.png"
        alt="Obra em linhas brancas: rostos sobrepostos em perfil e de frente"
        className="absolute top-0 left-0 z-0 ml-0 h-[62%] w-full overflow-hidden pl-0 lg:h-full lg:w-[55%]"
        inkColor="#FFFFFF"
        once
        delay={0}
      />

      <div className="absolute right-6 bottom-12 z-10 flex flex-col items-end text-[#FFFFFF] md:top-1/2 md:right-[5%] md:bottom-auto md:-translate-y-1/2">
        <InkHeadline
          as="h1"
          by="word"
          trigger="inView"
          once
          delay={0}
          inkColor="#FFFFFF"
          className="text-right font-light leading-none tracking-normal text-[clamp(4.5rem,16vw,12rem)] text-[#FFFFFF]"
        >
          RAW
        </InkHeadline>
        <InkHeadline
          as="p"
          by="word"
          trigger="inView"
          once
          delay={0}
          inkColor="#FFFFFF"
          className="text-right font-light uppercase leading-tight tracking-[0.4em] text-lg text-[#FFFFFF] xl:text-xl"
        >
          {"GALERIA\nDE\nARTE"}
        </InkHeadline>
      </div>
    </section>
  );
}
