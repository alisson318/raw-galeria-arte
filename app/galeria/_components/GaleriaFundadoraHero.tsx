"use client";

import Elias from "@/components/ui/elias-author-hero";

export default function GaleriaFundadoraHero() {
  return (
    <Elias
      hideNavbar
      disableSplash
      name={{ first: "Jamile", last: "Elias" }}
      intro={{
        roles: ["Artista Visual", "Curadora", "Expógrafa"],
        headline: ["Fundadora da RAW e o olhar por trás de cada escolha."],
        description:
          "À frente da RAW Galeria em Maringá, Jamile une olhar autoral e consultoria próxima para conectar obras originais a colecionadores e projetos de arquitetura.",
      }}
      portrait={{
        src: "/assets/jamile-retrato.webp",
        alt: "Jamile Elias, fundadora e curadora da RAW Galeria de Arte",
        width: 900,
        height: 1125,
      }}
      books={[]}
      letter={{
        eyebrow: "NOTA DA CURADORA",
        greeting: "",
        stamp: "RAW · PR",
        postmark: "RAW GALERIA",
        seal: "JE",
        sealing: "NOTA DA CURADORA",
        messages: [
          "Uma obra muda o ritmo de um espaço. Ela pede tempo, luz natural e o olhar atento de quem convive com ela todos os dias.",
        ],
        counter: "RAW",
        footer: "RAW GALERIA · MARINGÁ",
      }}
      socialLinks={[
        { label: "Instagram", href: "https://instagram.com/rawgaleriadearte" },
        { label: "Acervo", href: "/acervo" },
        { label: "Contato", href: "/contato" },
      ]}
      motion={{
        cursor: { readLabel: "Ver" },
      }}
    />
  );
}
