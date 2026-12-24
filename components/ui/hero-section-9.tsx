"use client";

import React from "react";
import { motion, type Variants } from "motion/react";
import { HeroButton } from "@/app/galeria/_components/HeroButton";

export interface StatProps {
  value: string;
  label: string;
  icon: React.ReactNode;
}

export interface ActionProps {
  text: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  className?: string;
}

export interface CollageImage {
  src: string;
  alt: string;
}

export interface HeroSectionProps {
  title: React.ReactNode;
  subtitle: string;
  actions: ActionProps[];
  stats: StatProps[];
  images: (string | CollageImage)[];
  className?: string;
  sectionId?: string;
}

// Animation variants preserved from 21st.dev @ravikatiyar162/hero-section-9
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

const imageVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

function normalizeImage(item: string | CollageImage, fallbackAlt: string): CollageImage {
  if (typeof item === "string") return { src: item, alt: fallbackAlt };
  return item;
}

const HeroSection = ({
  title,
  subtitle,
  actions,
  stats,
  images,
  className = "",
  sectionId,
}: HeroSectionProps) => {
  const img0 = normalizeImage(images[0], "Interior da RAW Galeria de Arte");
  const img1 = normalizeImage(images[1], "Sala expositiva da RAW Galeria de Arte");
  const img2 = normalizeImage(images[2], "Ambiente com obras na RAW Galeria de Arte");

  return (
    <section
      id={sectionId}
      data-nav-tone="light"
      className={`w-full overflow-hidden bg-[#F4F3EF] py-20 text-[#161513] sm:py-28 ${className}`.trim()}
    >
      <div className="g-wrap mx-auto grid grid-cols-1 items-center gap-10 sm:gap-12 lg:grid-cols-2 lg:gap-10">
        {/* Left Column: Text Content */}
        <motion.div
          className="order-last flex flex-col items-center text-center lg:order-first lg:items-start lg:text-left"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.h2
            className="font-instrument-serif text-[clamp(2.5rem,5vw,4.5rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[#161513] text-balance"
            variants={itemVariants}
          >
            {title}
          </motion.h2>
          <motion.p
            className="mt-6 max-w-md font-tight text-[16px] leading-[1.6] tracking-[-0.01em] text-[#161513]/75 text-pretty sm:text-[17px]"
            variants={itemVariants}
          >
            {subtitle}
          </motion.p>
          <motion.div
            className="mt-8 flex flex-wrap justify-center gap-3.5 lg:justify-start"
            variants={itemVariants}
          >
            {actions.map((action, index) =>
              action.href ? (
                <HeroButton
                  key={index}
                  href={action.href}
                  variant={action.variant ?? "primary"}
                  className={action.className}
                >
                  {action.text}
                </HeroButton>
              ) : (
                <HeroButton
                  key={index}
                  onClick={action.onClick}
                  variant={action.variant ?? "primary"}
                  className={action.className}
                >
                  {action.text}
                </HeroButton>
              ),
            )}
          </motion.div>
          <motion.div
            className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-5 lg:justify-start"
            variants={itemVariants}
          >
            {stats.map((stat, index) => (
              <div key={index} className="flex items-center gap-3 text-left">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C8C4BA]/70 bg-[#EAE8E1] text-[#161513]">
                  {stat.icon}
                </div>
                <div>
                  <p className="font-tight text-[15px] font-medium leading-tight tracking-[-0.01em] text-[#161513]">
                    {stat.value}
                  </p>
                  <p className="font-tight text-[13px] leading-snug text-[#161513]/65">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Column: Image Collage */}
        <motion.div
          className="order-first relative mx-auto h-[372px] w-full max-w-[540px] sm:h-[460px] lg:order-last lg:h-[580px] lg:max-w-none"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Images */}
          <motion.div
            className="absolute left-1/2 top-0 h-[196px] w-[196px] -translate-x-1/2 rounded-2xl bg-[#EAE8E1] p-2 shadow-lg sm:h-64 sm:w-64 lg:left-[54%] lg:h-[268px] lg:w-[268px]"
            style={{ transformOrigin: "bottom center" }}
            variants={imageVariants}
          >
            <img
              src={img0.src}
              alt={img0.alt}
              className="h-full w-full rounded-xl object-cover"
            />
          </motion.div>
          <motion.div
            className="absolute right-0 top-[29%] h-[164px] w-[164px] rounded-2xl bg-[#EAE8E1] p-2 shadow-lg sm:top-1/3 sm:h-56 sm:w-56 lg:top-[30%] lg:h-[248px] lg:w-[248px]"
            style={{ transformOrigin: "left center" }}
            variants={imageVariants}
          >
            <img
              src={img1.src}
              alt={img1.alt}
              className="h-full w-full rounded-xl object-cover"
            />
          </motion.div>
          <motion.div
            className="absolute bottom-4 left-2 z-10 h-[184px] w-[184px] rounded-2xl bg-[#EAE8E1] p-2 shadow-lg sm:bottom-0 sm:left-0 sm:z-auto sm:h-48 sm:w-48 lg:z-10 lg:h-[316px] lg:w-[316px]"
            style={{ transformOrigin: "top right" }}
            variants={imageVariants}
          >
            <img
              src={img2.src}
              alt={img2.alt}
              className="h-full w-full rounded-xl object-cover"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
