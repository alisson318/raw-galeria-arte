import type { Metadata } from "next";
import { DM_Mono, Newsreader } from "next/font/google";
import "./galeria.css";

const newsreader = Newsreader({
  weight: ["300", "400"],
  style: ["normal", "italic"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-newsreader",
});

const dmMono = DM_Mono({
  weight: ["400"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-dm-mono",
});

export const metadata: Metadata = {
  title: "A Galeria — RAW Galeria de Arte",
  description:
    "Galeria de arte contemporânea em Maringá, fundada pela artista Jamile Elias. Obras originais e curadoria sob medida para arquitetos, designers de interiores e colecionadores.",
};

export default function GaleriaLayout({ children }: LayoutProps<"/galeria">) {
  return <div className={`galeria-root ${newsreader.variable} ${dmMono.variable}`}>{children}</div>;
}
