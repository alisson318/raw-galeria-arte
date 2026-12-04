"use client";

import { useEffect, useRef } from "react";
import Artista from "./Artista";
import FounderStory from "./FounderStory";
import {
  PaintDripCurtain,
  type PaintDripCurtainHandle,
  type PaintDirection,
} from "@/components/ui/animated-dots";

type LockSide = "none" | "artista-bottom" | "story-top";

const TRANSITION_MS = 1250;
const LOCK_READY_MS = 340;
const COOLDOWN_MS = 450;
const TRIGGER_DELTA = 25;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function FounderPaintTransition() {
  const containerRef = useRef<HTMLDivElement>(null);
  const artistaWrapRef = useRef<HTMLDivElement>(null);
  const storyWrapRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<PaintDripCurtainHandle>(null);

  const isAnimatingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lockSideRef = useRef<LockSide>("none");
  const lockReadyAtRef = useRef(0);
  const lockDeltaRef = useRef(0);
  const cooldownUntilRef = useRef(0);
  const swappedRef = useRef(false);
  const touchYRef = useRef<number | null>(null);

  useEffect(() => {
    const getBounds = () => {
      const story = storyWrapRef.current;
      if (!story) {
        return { storyTop: 0, artistaBottom: 0 };
      }
      const storyTop = Math.round(
        story.getBoundingClientRect().top + window.scrollY,
      );
      const artistaBottom = Math.max(0, storyTop - window.innerHeight);
      return { storyTop, artistaBottom };
    };

    const blockScrollKeys = (e: KeyboardEvent) => {
      if (!isAnimatingRef.current) return;
      const keys = [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp",
        " ",
        "Spacebar",
      ];
      if (keys.includes(e.key)) {
        e.preventDefault();
      }
    };

    const runTransition = (direction: PaintDirection) => {
      if (isAnimatingRef.current) return;
      if (performance.now() < cooldownUntilRef.current) return;

      const { storyTop, artistaBottom } = getBounds();
      isAnimatingRef.current = true;
      swappedRef.current = false;
      lockDeltaRef.current = 0;

      const start = performance.now();

      const tick = (now: number) => {
        const raw = Math.min(1, (now - start) / TRANSITION_MS);
        const progress = easeInOutCubic(raw);

        curtainRef.current?.draw(progress, direction);

        if (progress >= 0.5 && !swappedRef.current) {
          swappedRef.current = true;
          if (direction === "down") {
            window.scrollTo({ top: storyTop, behavior: "instant" as ScrollBehavior });
          } else {
            window.scrollTo({
              top: artistaBottom,
              behavior: "instant" as ScrollBehavior,
            });
          }
        }

        if (progress >= 1) {
          curtainRef.current?.draw(1, direction);
          isAnimatingRef.current = false;
          rafRef.current = null;
          cooldownUntilRef.current = performance.now() + COOLDOWN_MS;
          lockReadyAtRef.current = performance.now() + COOLDOWN_MS;
          lockDeltaRef.current = 0;

          if (direction === "down") {
            lockSideRef.current = "story-top";
          } else {
            lockSideRef.current = "artista-bottom";
          }
          return;
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }
      if (performance.now() < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      const deltaY = e.deltaY;
      if (deltaY === 0) return;

      const { storyTop, artistaBottom } = getBounds();
      const y = window.scrollY;
      const vh = window.innerHeight;

      // Middle-zone drift — free scrollbar drag between sections
      if (y > artistaBottom + 24 && y < storyTop - 24) {
        lockSideRef.current = "none";
        lockDeltaRef.current = 0;
        return;
      }

      // ── Scrolling DOWN ──────────────────────────────────────────
      if (deltaY > 0) {
        if (lockSideRef.current === "story-top") {
          lockSideRef.current = "none";
          lockDeltaRef.current = 0;
          return;
        }

        const nearArtistaBottom =
          y <= artistaBottom + 24 &&
          y + deltaY >= artistaBottom - 4 &&
          y >= artistaBottom - vh * 0.6;

        if (nearArtistaBottom) {
          e.preventDefault();

          if (lockSideRef.current !== "artista-bottom") {
            window.scrollTo({
              top: artistaBottom,
              behavior: "instant" as ScrollBehavior,
            });
            lockSideRef.current = "artista-bottom";
            lockReadyAtRef.current = performance.now() + LOCK_READY_MS;
            lockDeltaRef.current = 0;
            return;
          }

          if (performance.now() < lockReadyAtRef.current) {
            window.scrollTo({
              top: artistaBottom,
              behavior: "instant" as ScrollBehavior,
            });
            return;
          }

          lockDeltaRef.current += deltaY;
          window.scrollTo({
            top: artistaBottom,
            behavior: "instant" as ScrollBehavior,
          });
          if (lockDeltaRef.current >= TRIGGER_DELTA) {
            lockDeltaRef.current = 0;
            runTransition("down");
          }
          return;
        }
      }

      // ── Scrolling UP ────────────────────────────────────────────
      if (deltaY < 0) {
        if (lockSideRef.current === "artista-bottom") {
          lockSideRef.current = "none";
          lockDeltaRef.current = 0;
          return;
        }

        const nearStoryTop =
          y >= storyTop - 24 &&
          y + deltaY <= storyTop + 4 &&
          y <= storyTop + vh * 0.6;

        if (nearStoryTop) {
          e.preventDefault();

          if (lockSideRef.current !== "story-top") {
            window.scrollTo({
              top: storyTop,
              behavior: "instant" as ScrollBehavior,
            });
            lockSideRef.current = "story-top";
            lockReadyAtRef.current = performance.now() + LOCK_READY_MS;
            lockDeltaRef.current = 0;
            return;
          }

          if (performance.now() < lockReadyAtRef.current) {
            window.scrollTo({
              top: storyTop,
              behavior: "instant" as ScrollBehavior,
            });
            return;
          }

          lockDeltaRef.current += Math.abs(deltaY);
          window.scrollTo({
            top: storyTop,
            behavior: "instant" as ScrollBehavior,
          });
          if (lockDeltaRef.current >= TRIGGER_DELTA) {
            lockDeltaRef.current = 0;
            runTransition("up");
          }
          return;
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isAnimatingRef.current) {
        e.preventDefault();
        return;
      }
      if (performance.now() < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      const touchY = e.touches[0]?.clientY;
      if (touchY == null || touchYRef.current == null) return;

      const deltaY = touchYRef.current - touchY; // positive = finger up = scroll down
      touchYRef.current = touchY;
      if (Math.abs(deltaY) < 0.5) return;

      const { storyTop, artistaBottom } = getBounds();
      const y = window.scrollY;
      const vh = window.innerHeight;

      if (y > artistaBottom + 24 && y < storyTop - 24) {
        lockSideRef.current = "none";
        lockDeltaRef.current = 0;
        return;
      }

      if (deltaY > 0) {
        if (lockSideRef.current === "story-top") {
          lockSideRef.current = "none";
          lockDeltaRef.current = 0;
          return;
        }

        const nearArtistaBottom =
          y <= artistaBottom + 24 &&
          y + deltaY >= artistaBottom - 4 &&
          y >= artistaBottom - vh * 0.6;

        if (nearArtistaBottom) {
          e.preventDefault();

          if (lockSideRef.current !== "artista-bottom") {
            window.scrollTo({
              top: artistaBottom,
              behavior: "instant" as ScrollBehavior,
            });
            lockSideRef.current = "artista-bottom";
            lockReadyAtRef.current = performance.now() + LOCK_READY_MS;
            lockDeltaRef.current = 0;
            return;
          }

          if (performance.now() < lockReadyAtRef.current) {
            window.scrollTo({
              top: artistaBottom,
              behavior: "instant" as ScrollBehavior,
            });
            return;
          }

          lockDeltaRef.current += deltaY;
          window.scrollTo({
            top: artistaBottom,
            behavior: "instant" as ScrollBehavior,
          });
          if (lockDeltaRef.current >= TRIGGER_DELTA) {
            lockDeltaRef.current = 0;
            runTransition("down");
          }
          return;
        }
      }

      if (deltaY < 0) {
        if (lockSideRef.current === "artista-bottom") {
          lockSideRef.current = "none";
          lockDeltaRef.current = 0;
          return;
        }

        const nearStoryTop =
          y >= storyTop - 24 &&
          y + deltaY <= storyTop + 4 &&
          y <= storyTop + vh * 0.6;

        if (nearStoryTop) {
          e.preventDefault();

          if (lockSideRef.current !== "story-top") {
            window.scrollTo({
              top: storyTop,
              behavior: "instant" as ScrollBehavior,
            });
            lockSideRef.current = "story-top";
            lockReadyAtRef.current = performance.now() + LOCK_READY_MS;
            lockDeltaRef.current = 0;
            return;
          }

          if (performance.now() < lockReadyAtRef.current) {
            window.scrollTo({
              top: storyTop,
              behavior: "instant" as ScrollBehavior,
            });
            return;
          }

          lockDeltaRef.current += Math.abs(deltaY);
          window.scrollTo({
            top: storyTop,
            behavior: "instant" as ScrollBehavior,
          });
          if (lockDeltaRef.current >= TRIGGER_DELTA) {
            lockDeltaRef.current = 0;
            runTransition("up");
          }
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", blockScrollKeys, { passive: false });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", blockScrollKeys);
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      isAnimatingRef.current = false;
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full bg-white">
      <div ref={artistaWrapRef} className="relative z-10 w-full bg-white">
        <Artista />
      </div>
      <div
        ref={storyWrapRef}
        className="relative z-10 w-full min-h-screen bg-white"
      >
        <FounderStory />
      </div>
      <PaintDripCurtain ref={curtainRef} />
    </div>
  );
}
