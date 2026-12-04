import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "RAW Galeria de Arte",
  description: "Galeria de arte contemporânea",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${jost.variable} h-full antialiased`}>
      <body className={`${jost.className} min-h-full flex flex-col bg-black text-white`}>
        {children}
      </body>
    </html>
  );
}
