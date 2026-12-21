"use client";

import { useCallback, useRef, useState } from "react";
import { GalleryOverlay } from "./GalleryOverlay";
import { HeroContent } from "./HeroContent";
import { PerspectiveBackground } from "./PerspectiveBackground";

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

        <div className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center px-4 pb-12 pt-20 md:px-12 xl:px-6 xl:pb-20 xl:pt-20">
          <HeroContent
            onExplore={handleExplore}
            exploreButtonRef={exploreButtonRef}
          />
        </div>
      </div>

      <GalleryOverlay
        open={galleryOpen}
        onClose={handleCloseGallery}
        returnFocusRef={exploreButtonRef}
      />
    </section>
  );
}
