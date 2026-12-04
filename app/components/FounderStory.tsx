"use client";

import { motion } from "motion/react";

export default function FounderStory() {
  return (
    <section className="relative z-10 w-full bg-white text-black py-16 lg:py-0 lg:pt-6 lg:h-screen flex items-center overflow-hidden">
      <div className="w-full max-w-[1200px] mx-auto px-8 md:px-14 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        <div className="lg:col-span-7 lg:-ml-8 xl:-ml-12">
          <motion.div
            className="max-w-[580px]"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
          >
            <span className="block text-xs md:text-sm uppercase tracking-[0.25em] text-zinc-500 mb-6">
              A ORIGEM
            </span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl xl:text-[4.25rem] text-black leading-[1.08] tracking-tight mb-8">
              A coragem de assumir a arte como destino.
            </h2>
            <div className="space-y-6 text-base lg:text-lg text-zinc-600 font-light leading-relaxed">
              <p>
                Depois de anos transitando pela moda, pela publicidade e pelo
                universo empresarial, um momento decisivo de superação levou
                Jamile Elias a colocar no papel o que sempre pulsou desde a
                infância: assumir-se por inteiro como artista plástica e viver
                da própria criação.
              </p>
              <p>
                Dessa virada de chave nasceu a RAW Galeria de Arte — mais do que
                a realização de um sonho pessoal, um espaço criado para abrir
                caminhos e dar visibilidade a outros artistas, dos talentos em
                início de trajetória aos nomes já consolidados.
              </p>
            </div>
          </motion.div>
        </div>

        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-[340px] sm:max-w-[370px] aspect-[9/16] rounded-2xl overflow-hidden bg-black shadow-[0_24px_60px_rgba(0,0,0,0.14)] border border-black/5">
            <iframe
              src="https://www.youtube.com/embed/JA6_u6ZkBpk?rel=0&modestbranding=1"
              title="Jamile Elias — Como a arte entrou na minha vida"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
