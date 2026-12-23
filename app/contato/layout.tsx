import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Mono, Newsreader } from "next/font/google";
import "./contato.css";

const newsreader = Newsreader({
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-newsreader",
});

const dmMono = DM_Mono({
  weight: ["400", "500"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-dm-mono",
});

export const metadata: Metadata = {
  title: "Contato — RAW Galeria de Arte",
  description:
    "Atendimento autoral em Maringá para aquisição de originais, projetos de arquitetura e visitas com hora marcada na RAW Galeria de Arte.",
};

export default function ContatoLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${newsreader.variable} ${dmMono.variable}`}>
      {children}
    </div>
  );
}
