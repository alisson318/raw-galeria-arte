"use client";

import { AsciiArt } from "./antic-athena";

export default function PrimeiroOlhar() {
  return (
    <section className="relative w-full min-h-screen bg-black overflow-hidden flex items-center justify-center">
      <div className="absolute inset-x-0 bottom-0 h-[80vh] md:h-full z-0 opacity-20 pointer-events-none flex items-end justify-center overflow-hidden">
        <AsciiArt className="h-full w-full max-w-5xl origin-bottom md:scale-105 object-bottom" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-serif uppercase tracking-widest text-white">
          Primeiro Olhar
        </h2>
        <p className="mt-6 text-xs md:text-sm uppercase tracking-[0.4em] text-zinc-400 font-light">
          Catálogo de Obras Selecionadas
        </p>
      </div>
    </section>
  );
}
