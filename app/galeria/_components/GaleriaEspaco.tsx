"use client";

import { Compass, Frame, MapPin } from "lucide-react";
import HeroSection from "@/components/ui/hero-section-9";

export default function GaleriaEspaco() {
  return (
    <HeroSection
      sectionId="visita-galeria"
      title="Venha ver as obras de perto."
      subtitle="Nada substitui estar diante de uma obra original e perceber de perto a escala, o volume do relevo e o gesto de cada artista. Agende uma visita à galeria em Maringá ou uma conversa de curadoria para o seu projeto."
      actions={[
        {
          text: "Agendar visita",
          href: "/contato",
          variant: "primary",
        },
        {
          text: "Explorar acervo",
          href: "/acervo",
          variant: "secondary",
        },
      ]}
      stats={[
        {
          value: "Maringá · PR",
          label: "Galeria física",
          icon: <MapPin className="h-4 w-4 text-[#161513]/75" />,
        },
        {
          value: "Curadoria",
          label: "Projetos sob medida",
          icon: <Compass className="h-4 w-4 text-[#161513]/75" />,
        },
        {
          value: "Acervo RAW",
          label: "Obras originais",
          icon: <Frame className="h-4 w-4 text-[#161513]/75" />,
        },
      ]}
      images={[
        {
          src: "/assets/galeria-3.jpeg",
          alt: "Estar da RAW Galeria com sofá em linho cru, mesa de travertino e telas contemporâneas",
        },
        {
          src: "/assets/galeria-1.jpeg",
          alt: "Parede expositiva da RAW Galeria de Arte com pinturas contemporâneas e escultura sobre mesa de mármore",
        },
        {
          src: "/assets/galeria-editorial.jpeg",
          alt: "Fachada e acervo da RAW Galeria de Arte em Maringá",
        },
      ]}
    />
  );
}
