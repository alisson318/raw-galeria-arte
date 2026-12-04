"use client";

// AsciiArt — "antic athena", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies.
// Remix: https://21st.dev/community/ascii/editor?from=4f181888-20f1-4120-9b1f-1e37222cecdc
//
// Note: 21st ships this recipe as a pre-rendered MP4 (no canvas/particle
// loop in the published component). Side sparkles are baked into the
// footage; callers should mask/crop them rather than expecting a particle array.
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src="https://assets.21st.dev/ascii-recipes/videos/user_3IDeKmRXeR3wRaMfn2TI1zIYRRy/ade49d6b-87c5-405c-ae12-159044c70398.mp4"
      poster="https://assets.21st.dev/ascii-recipes/thumbnails/user_3IDeKmRXeR3wRaMfn2TI1zIYRRy/493ccc74-36fc-4995-afaa-61f8e0092ca9.webp"
      autoPlay
      loop
      muted
      playsInline
      aria-label="antic athena — animated ASCII art"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "contain",
        // Isolate the Athena figure: the side “particles” are baked into the
        // video frames (source image sparkles), not a separate render loop.
        WebkitMaskImage:
          "radial-gradient(ellipse 42% 58% at 50% 48%, #000 52%, transparent 78%)",
        maskImage:
          "radial-gradient(ellipse 42% 58% at 50% 48%, #000 52%, transparent 78%)",
      }}
    />
  );
}
