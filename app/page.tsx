"use client";

import { useEffect } from "react";
import RawSplashIntro from "./components/RawSplashIntro";
import Header from "./components/Header";
import ConcreteHallTransition from "./components/ConcreteHallTransition";

function unlockHomeScroll() {
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  document.documentElement.style.overscrollBehavior = "";
}

function refreshHomeScrollTriggers() {
  requestAnimationFrame(() => {
    void import("gsap/ScrollTrigger")
      .then(({ ScrollTrigger }) => {
        ScrollTrigger.refresh();
      })
      .catch(() => {});
  });
}

export default function Home() {
  // Route-entry safeguard: clear stuck scroll locks from door enter /acervo
  // when remounting `/`. Do NOT unlock while the first-load splash is active —
  // RawSplashIntro owns overflow until it finishes.
  useEffect(() => {
    const splash = document.getElementById("raw-splash-intro");
    const splashBlocking =
      !!splash &&
      splash.dataset.exit !== "1" &&
      splash.style.display !== "none";

    if (!splashBlocking) {
      unlockHomeScroll();
    }
    window.dispatchEvent(new Event("raw:home-reset"));
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    refreshHomeScrollTriggers();

    const onPageShow = () => {
      const liveSplash = document.getElementById("raw-splash-intro");
      const liveBlocking =
        !!liveSplash &&
        liveSplash.dataset.exit !== "1" &&
        liveSplash.style.display !== "none";
      if (!liveBlocking) {
        unlockHomeScroll();
      }
      window.dispatchEvent(new Event("raw:home-reset"));
      refreshHomeScrollTriggers();
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.removeEventListener("pageshow", onPageShow);
      unlockHomeScroll();
    };
  }, []);

  return (
    <main>
      <RawSplashIntro />
      <Header />
      <ConcreteHallTransition />
    </main>
  );
}
