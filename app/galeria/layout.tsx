import type { Metadata } from "next";
import {
  DM_Mono,
  Instrument_Serif,
  Inter_Tight,
  Newsreader,
} from "next/font/google";
import "./galeria.css";

const instrumentSerif = Instrument_Serif({
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-instrument-serif",
});

const interTight = Inter_Tight({
  weight: ["400", "500", "600"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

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
  return (
    <div
      className={`galeria-root ${instrumentSerif.variable} ${interTight.variable} ${newsreader.variable} ${dmMono.variable}`}
    >
      {children}
    </div>
  );
}
