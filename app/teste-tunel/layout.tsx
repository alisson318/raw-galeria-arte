import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import "@/app/galeria/galeria.css";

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

export const metadata: Metadata = {
  title: "Teste Túnel — RAW Galeria de Arte",
  robots: { index: false, follow: false },
};

export default function TesteTunelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`galeria-root ${instrumentSerif.variable} ${interTight.variable}`}
    >
      {children}
    </div>
  );
}
