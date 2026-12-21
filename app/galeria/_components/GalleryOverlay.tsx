"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ARTWORKS } from "@/app/acervo/prints-data";
import GalleryTunnel from "./GalleryTunnel";
import { useTunnelConfig } from "./useTunnelConfig";

const TUNNEL_IMAGES = ARTWORKS.map((artwork) => ({
  src: artwork.images[0],
  alt: `${artwork.title} — ${artwork.artist}`,
}));

const EASE_OUT = [0.215, 0.61, 0.355, 1] as const;

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type GalleryOverlayProps = {
  open: boolean;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
};

export const GalleryOverlay = ({
  open,
  onClose,
  returnFocusRef,
}: GalleryOverlayProps) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const { tunnelSize, fade, boost } = useTunnelConfig();

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );

      if (focusables.length === 0) {
        event.preventDefault();
        closeButtonRef.current?.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);

      const targetToFocus = returnFocusRef?.current ?? previouslyFocused;
      if (targetToFocus && targetToFocus.isConnected) {
        targetToFocus.focus();
      }
    };
  }, [open, onClose, returnFocusRef]);

  if (!open) return null;

  const handleBackdropKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
      className="fixed inset-0 z-[60] flex flex-col bg-[#F4F3EF]"
    >
      <h2 id={titleId} className="sr-only">
        Túnel interativo do acervo RAW Galeria de Arte
      </h2>

      <div className="relative z-10 flex items-center justify-between px-4 py-4 min-[360px]:px-6 xl:px-8">
        <p className="font-tight text-[15px] tracking-[-0.3px] text-[#161513]/70">
          Segure para acelerar · Esc para fechar
        </p>
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Fechar galeria"
          onClick={onClose}
          className="inline-flex min-h-11 min-w-11 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-solid border-[#C8C4BA] bg-[#F4F3EF] px-4 font-tight text-[14px] font-medium tracking-[-0.28px] text-[#161513] transition-[border-color,opacity,transform] duration-200 ease focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161513] active:scale-[0.97] [-webkit-tap-highlight-color:transparent] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#161513]"
        >
          Fechar
        </button>
      </div>

      <div
        className="relative min-h-0 flex-1"
        onKeyDown={handleBackdropKeyDown}
      >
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
        />
      </div>
    </motion.div>
  );
};
