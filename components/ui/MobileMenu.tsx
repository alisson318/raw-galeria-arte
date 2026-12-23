"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "@ark-ui/react/menu";
import { Portal } from "@ark-ui/react/portal";
import { ChevronDown } from "lucide-react";

const PRIMARY_LINKS = [
  { href: "/", label: "Início" },
  { href: "/galeria", label: "A Galeria" },
  { href: "/acervo", label: "Acervo" },
  { href: "/eventos", label: "Eventos" },
] as const;

const CONTACT_LINK = { href: "/contato", label: "Contato" } as const;

export interface MobileMenuProps {
  /**
   * "blend": para uso dentro do Header global com `mix-blend-difference`
   *   (botão branco que inverte para escuro em seções claras e fica branco
   *   sobre seções escuras como a Hero preta da /galeria).
   * "light": para uso em cabeçalhos claros sem `mix-blend-difference` (ex: /acervo).
   */
  tone?: "blend" | "light";
  /** Callback opcional ao clicar em "Início" (ex: resetar scroll/WebGL da Home). */
  onHomeNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Callback opcional ao clicar em "Acervo" (ex: retornar à sala 3D no /acervo). */
  onAcervoNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Classe extra no container externo (`md:hidden`). */
  className?: string;
}

export function MobileMenu({
  tone = "blend",
  onHomeNavigate,
  onAcervoNavigate,
  className = "",
}: MobileMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Fecha o menu automaticamente ao mudar de rota
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Fecha se a tela expandir para desktop (md >= 768px)
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  // Trava o scroll da página enquanto o menu mobile estiver aberto,
  // restaurando o estado anterior ao fechar (preserva o lock próprio do /acervo).
  useEffect(() => {
    if (!open) return;

    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyTouchAction = body.style.touchAction;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouchAction;
    };
  }, [open]);

  const handleLinkClick = (
    href: string,
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    setOpen(false);
    if (href === "/" && onHomeNavigate) {
      onHomeNavigate(event);
      return;
    }
    if (href === "/acervo" && onAcervoNavigate) {
      onAcervoNavigate(event);
    }
  };

  const triggerToneClass =
    tone === "light"
      ? "border-[#1A1816]/25 bg-[#F5EFE6]/90 text-[#1A1816] hover:bg-[#EDE7DE] focus-visible:outline-[#1A1816]"
      : "border-white/45 bg-transparent text-white hover:bg-white/10 focus-visible:outline-white";

  const renderItem = (link: { href: string; label: string }) => {
    const isActive =
      link.href === "/"
        ? pathname === "/"
        : pathname === link.href || pathname.startsWith(`${link.href}/`);

    return (
      <Menu.Item key={link.href} value={link.href} asChild>
        <Link
          href={link.href}
          aria-current={isActive ? "page" : undefined}
          onClick={(event) => handleLinkClick(link.href, event)}
          className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-sm tracking-[0.08em] no-underline transition-colors duration-150 focus:outline-none data-[highlighted]:bg-[#EDE7DE] data-[highlighted]:text-[#1A1816] ${
            isActive
              ? "bg-[#EDE7DE] font-medium text-[#1A1816]"
              : "font-light text-[#1A1816]/80 hover:bg-[#EDE7DE] hover:text-[#1A1816]"
          }`}
        >
          <span>{link.label}</span>
          {isActive ? (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1A1816]"
            />
          ) : null}
        </Link>
      </Menu.Item>
    );
  };

  return (
    <div className={`md:hidden ${className}`}>
      <Menu.Root
        open={open}
        onOpenChange={(details) => setOpen(details.open)}
        positioning={{
          placement: "bottom-end",
          gutter: 10,
        }}
      >
        <Menu.Trigger
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-normal uppercase tracking-[0.14em] transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 ${triggerToneClass}`}
          style={{ fontFamily: 'var(--font-jost), "Jost", sans-serif' }}
        >
          <span>Menu</span>
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </Menu.Trigger>

        <Portal>
          {open ? (
            <div
              aria-hidden="true"
              className="fixed inset-0 z-[999998] bg-[#1A1816]/25 backdrop-blur-[2px] md:hidden"
              onClick={() => setOpen(false)}
            />
          ) : null}

          <Menu.Positioner className="z-[999999] md:hidden">
            <Menu.Content
              className="min-w-56 overflow-hidden rounded-xl border border-[#1A1816]/12 bg-[#F5EFE6] p-1.5 text-[#1A1816] shadow-[0_20px_50px_rgba(26,24,22,0.18)] outline-none focus-visible:outline-none"
              style={{ fontFamily: 'var(--font-jost), "Jost", sans-serif' }}
            >
              {PRIMARY_LINKS.map(renderItem)}
              <Menu.Separator className="my-1.5 h-px bg-[#1A1816]/10" />
              {renderItem(CONTACT_LINK)}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </div>
  );
}

export default MobileMenu;
