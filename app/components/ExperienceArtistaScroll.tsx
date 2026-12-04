"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Experience from "./Experience";
import Artista from "./Artista";

export default function ExperienceArtistaScroll() {
  const container = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.8]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, -5]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setActive(desktop.matches && !reduceMotion.matches);
    };

    update();
    desktop.addEventListener("change", update);
    reduceMotion.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      reduceMotion.removeEventListener("change", update);
    };
  }, []);

  return (
    <div className="relative bg-black">
      <div
        ref={container}
        className="relative z-0 overflow-x-clip lg:h-[200vh]"
      >
        <motion.div
          style={active ? { scale, rotate } : undefined}
          className="origin-center lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden"
        >
          <Experience />
        </motion.div>
      </div>
      <div className="relative z-10 lg:-mt-[100vh]">
        <Artista />
      </div>
    </div>
  );
}
