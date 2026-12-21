"use client";

import { useReducedMotion } from "motion/react";
import { ARTWORKS } from "@/app/acervo/prints-data";
import GalleryTunnel from "./GalleryTunnel";
import { useTunnelConfig } from "./useTunnelConfig";

const TUNNEL_IMAGES = ARTWORKS.map((artwork) => ({
  src: artwork.images[0],
  alt: `${artwork.title} — ${artwork.artist}`,
}));

/**
 * Animated Three.js gallery tunnel.
 * Click/hold empty areas to boost; UI stays clickable above.
 */
export const PerspectiveBackground = () => {
  const reduceMotion = useReducedMotion();
  const { tunnelSize, fade, boost } = useTunnelConfig();

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <GalleryTunnel
        background="#F4F3EF"
        lineColor="#C8C4BA"
        lineOpacity={50}
        grid={4}
        tunnelSize={tunnelSize}
        speed={reduceMotion ? 0 : 9}
        boost={reduceMotion ? 0 : boost}
        fade={fade}
        label={false}
        images={TUNNEL_IMAGES}
        style={{ width: "100%", height: "100%" }}
      />

      {/* Soft center veil — stronger on desktop to keep typography effortless to read */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,243,239,0.55)_0%,rgba(244,243,239,0.22)_40%,transparent_64%)] md:bg-[radial-gradient(ellipse_at_center,rgba(244,243,239,0.62)_0%,rgba(244,243,239,0.3)_38%,transparent_62%)] xl:bg-[radial-gradient(ellipse_at_center,rgba(244,243,239,0.72)_0%,rgba(244,243,239,0.38)_36%,transparent_60%)]" />

      {/* Top edge veil behind the fixed mix-blend-difference Header to prevent mid-tone color inversion */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(to_bottom,#F4F3EF_0%,#F4F3EF_48%,rgba(244,243,239,0.72)_74%,transparent_100%)]" />
    </div>
  );
};
