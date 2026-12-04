import type { ReactNode } from "react";
import { DM_Mono, Newsreader, Oswald } from "next/font/google";
import "./acervo.css";

const oswald = Oswald({
  weight: ["200", "300", "400", "500", "600", "700"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-oswald",
});

const newsreader = Newsreader({
  weight: ["200", "300", "400", "500", "600", "700", "800"],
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

export const metadata = { title: "RAW Galeria de Arte — Acervo" };

export default function AcervoLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`zestwell-root booting ${oswald.variable} ${newsreader.variable} ${dmMono.variable}`}
    >
      {children}
    </div>
  );
}
