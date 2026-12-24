"use client";

import dynamic from "next/dynamic";

export const DynamicGaleriaTunelCitacao = dynamic(
  () => import("./GaleriaTunelCitacao"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-lvh min-h-[34rem] w-full bg-[#F4F3EF]"
      />
    ),
  },
);

export const DynamicGaleriaHero = dynamic(() => import("./GaleriaHero"), {
  ssr: false,
  loading: () => (
    <div aria-hidden="true" className="h-screen w-full bg-[#F4F3EF]" />
  ),
});

export const DynamicJamileRagdollFooter = dynamic(
  () => import("../../components/JamileRagdollFooter"),
  {
    ssr: false,
    loading: () => (
      <div
        id="contato"
        aria-hidden="true"
        className="h-screen min-h-[680px] scroll-mt-24 border-t border-white/15 bg-black"
      />
    ),
  },
);
