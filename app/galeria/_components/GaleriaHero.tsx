"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { HeroContent } from "./HeroContent";
import { PerspectiveBackground } from "./PerspectiveBackground";

const GalleryOverlay = dynamic(
  () => import("./GalleryOverlay").then((mod) => mod.GalleryOverlay),
  { ssr: false },
);

export default function GaleriaHero() {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const exploreButtonRef = useRef<HTMLButtonElement>(null);

  const handleExplore = useCallback(() => {
    setGalleryOpen(true);
  }, []);

  const handleCloseGallery = useCallback(() => {
    setGalleryOpen(false);
  }, []);

  return (
    <section
      aria-label="Galeria em perspectiva RAW"
      className="relative w-full overflow-hidden bg-[#F4F3EF]"
    >
      <div className="relative mx-auto flex h-screen w-full max-w-[1600px] flex-col min-[1600px]:max-w-none">
        <PerspectiveBackground />

        <div className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center px-4 pb-12 pt-6 md:px-12 md:pt-20 xl:px-6 xl:pb-20 xl:pt-20">
          <HeroContent
            onExplore={handleExplore}
            exploreButtonRef={exploreButtonRef}
          />
        </div>
      </div>

      {galleryOpen && (
        <GalleryOverlay
          open={galleryOpen}
          onClose={handleCloseGallery}
          returnFocusRef={exploreButtonRef}
        />
      )}
    </section>
  );
}
