"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";

const BIO =
  "Artista visual e escultora, Jamile Elias manifesta sua vocação criativa desde a infância. Autodidata, consolidou uma produção vigorosa nos últimos seis anos, somando mais de trezentas obras que se destacam pelo grande formato e pela minuciosa complexidade de detalhes. Sua pesquisa transita com fluidez entre a pintura e a tridimensionalidade.";

export default function Artista() {
  return (
    <section
      id="artistas"
      className="relative z-10 w-full min-h-[115vh] lg:min-h-[120vh] bg-white overflow-hidden flex flex-col pt-[40vh] lg:pt-[50vh]"
    >
      <div className="absolute top-14 lg:top-20 left-1/2 -translate-x-1/2 w-full text-center z-20 pointer-events-none px-4">
        <h3 className="text-5xl md:text-7xl lg:text-[6.5rem] xl:text-[8.5rem] font-serif uppercase tracking-[0.25em] text-black">
          FUNDADORA
        </h3>
      </div>

      <div className="relative z-30 w-full max-w-[1500px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-3 mt-4 lg:mt-8 pb-20 pointer-events-none">
        <div className="col-span-1 flex flex-col pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <h2 className="text-7xl md:text-8xl lg:text-[7.5rem] xl:text-[9rem] font-serif text-black leading-[0.85] tracking-tight">
              Jamile
              <br />
              Elias.
            </h2>
          </motion.div>
        </div>

        <div className="col-span-1 lg:col-start-3 flex flex-col justify-center w-full max-w-[400px] ml-auto pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <p className="text-base lg:text-lg text-zinc-600 font-light leading-relaxed">
              {BIO}
            </p>
            <Link
              href="/artista"
              className="mt-6 inline-block text-sm font-light tracking-[0.18em] text-black underline underline-offset-4"
            >
              CONHEÇA A ARTISTA
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[650px] xl:max-w-[850px] flex justify-center items-end z-10 pointer-events-none">
        <div className="absolute bottom-[10%] w-[450px] h-[450px] xl:w-[580px] xl:h-[580px] bg-[#facc15] rounded-full z-10" />
        <Image
          src="/assets/jamile-retrato.webp"
          alt="Jamile Elias"
          width={500}
          height={700}
          unoptimized
          className="relative z-20 object-contain object-bottom w-full max-h-[82vh] xl:max-h-[88vh] h-auto"
        />
      </div>
    </section>
  );
}
