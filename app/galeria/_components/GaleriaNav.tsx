"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/galeria", label: "A Galeria", current: true },
  { href: "/acervo", label: "Acervo" },
  { href: "/eventos", label: "Eventos" },
  { href: "#contato", label: "Contato" },
] as const;

export default function GaleriaNav() {
  const headerRef = useRef<HTMLElement>(null);
  const [solid, setSolid] = useState(false);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = (headerRef.current?.offsetHeight ?? 72) / 2;
      setSolid(window.scrollY > 8);
      setDark(
        Array.from(document.querySelectorAll<HTMLElement>("[data-nav-tone='dark']")).some((el) => {
          const box = el.getBoundingClientRect();
          return box.top <= line && box.bottom >= line;
        }),
      );
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 820px)");
    const onDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  const className = ["g-nav", solid && "is-solid", dark && "is-dark", open && "is-open"].filter(Boolean).join(" ");

  return (
    <header ref={headerRef} className={className}>
      <div className="g-wrap g-nav__inner">
        <Link href="/" className="g-nav__logo" onClick={() => setOpen(false)}>
          RAW
        </Link>
        <nav className="g-nav__links" aria-label="Principal">
          {LINKS.map((link) =>
            link.href.startsWith("#") ? (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ) : (
              <Link key={link.href} href={link.href} aria-current={"current" in link ? "page" : undefined}>
                {link.label}
              </Link>
            ),
          )}
        </nav>
        <button
          type="button"
          className="g-nav__toggle g-meta"
          aria-expanded={open}
          aria-controls="galeria-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Fechar" : "Menu"}
        </button>
      </div>
      <div id="galeria-menu" className="g-nav__panel" hidden={!open}>
        <nav aria-label="Principal (menu)">
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}>
                {link.href.startsWith("#") ? (
                  <a href={link.href} onClick={() => setOpen(false)}>
                    {link.label}
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    aria-current={"current" in link ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <p className="g-meta">Rua José do Patrocínio, 558 · Maringá, PR</p>
      </div>
    </header>
  );
}
