# PROJECT_CONTEXT — RAW Galeria de Arte · `/galeria`

Index of locked decisions for the `/galeria` redesign (skill `studio-web-alto-padrao-v2`, V2.4).
Read this file first in every new chat (Lote 2, Lote 3).

## Status

| Lote | Scope | State |
| --- | --- | --- |
| 1 | `PROJECT_CONTEXT.md`, layout, tokens, `GaleriaNav`, `GaleriaHero` | Built, Gate 2 passed (cycle 2), waiting on Checkpoint 2 |
| 2 | Chapters 2–4 (Tese, Salas, Fundadora) | Not started (fresh chat) |
| 3 | Chapter 5 (Para onde seguir), footer contact, `npm run build`, Gate 3 | Not started (fresh chat) |

## Mode and Profile (locked)

- **Mode 1 — Editorial / Alto Ticket.** `/` (3D corridor) and the ragdoll footer already carry the experimental energy; `/galeria` is the calm counterpoint.
- **Profile A — Editorial / Galeria.** Serif allowed, generous negative space, artwork first, social proof via press and curation. No Google stars, no review carousels, no invented numbers.
- Language PT-BR. **No colons in headlines or marketing copy.**

## Client facts (verified)

- RAW Galeria de Arte, Maringá, PR. Founder Jamile Elias, visual artist and expografista, moved from advertising to art.
- Press: [Revista ACIM, "Com arte, história e autoria", 20 Oct 2026](https://revista.acim.com.br/revista/45/artigo/488/com-arte-historia-e-autoria). Quote: "As pessoas querem ver a obra de perto, observar a textura e a dimensão."
- CNPJ registry ([MestreGeo](https://mestregeo.com.br/cnpj/pr/maringa/raw-galeria-de-arte-63929557000121)): founded 03/12/2025.
- **Address (approved):** Rua José do Patrocínio, 558, Zona 04, Maringá, PR.
- **WhatsApp:** (44) 99119-3568 `[CONFIRMAR]` — from CNPJ registry, Alisson confirms before Lote 3.
- **Email:** `[CONFIRMAR]` — Alisson confirms before Lote 3.
- Do NOT claim "primeira galeria de Maringá" (unverified).

## Stack

- Next 16.4.6 App Router, React 19.3, Tailwind 4, GSAP 3 + ScrollTrigger + `@gsap/react`.
- **No Lenis (approved deviation).** Native scroll keeps ScrollTrigger pinning and the `JamileRagdollFooter` pointer physics conflict-free.
- Next 16 notes: `next/image` `priority` is deprecated, use `preload` / `fetchPriority="high"`. Default `qualities` allowlist is `[75]`.
- `next.config.ts` has `cacheComponents: true`. `app/galeria/page.tsx` is a server component that renders client components.

## Files (all scoped to `/galeria`)

- `app/galeria/layout.tsx` — loads Newsreader + DM Mono, wraps in `.galeria-root`, imports `galeria.css`.
- `app/galeria/galeria.css` — tokens + nav + hero styles, all under `.galeria-root`.
- `app/galeria/_components/GaleriaNav.tsx` — fixed nav, `/acervo` metrics, mobile menu.
- `app/galeria/_components/GaleriaHero.tsx` — hero + "Luz de trilho" + desktop full-bleed.
- `app/galeria/page.tsx` — `GaleriaNav` → `GaleriaHero` → `JamileRagdollFooter`.
- **Never edit:** `app/components/Header.tsx`, `app/acervo/*`, `app/eventos/*`, `app/page.tsx`, home 3D files.

## Tokens (`.galeria-root`)

| Token | Value |
| --- | --- |
| `--paper` | `#F4F3EF` |
| `--stone` | `#E9E7E1` |
| `--ink` | `#1A1A1A` |
| `--black` | `#000000` |
| `--muted` | `#6E6B66` |
| `--body` | `#4A4744` |
| `--hairline` | `rgba(26,26,26,0.12)` |
| grain | SVG noise, opacity `0.03` |

**Fonts**
- Primary `--serif` Newsreader 300/400 + italic (`--font-newsreader`)
- Secondary `--sans` Jost 300/400/500 (root `--font-jost`)
- Tertiary `--mono` DM Mono 400 (`--font-dm-mono`)

**Type scale**
- H1 `clamp(2.75rem, 1.2rem + 5.2vw, 6.5rem)`, leading 0.96, tracking -0.02em
- H2 `clamp(2.25rem, 1rem + 3.4vw, 4.5rem)`
- Body `clamp(1rem, 0.94rem + 0.3vw, 1.1875rem)`, leading 1.6
- Meta 11px, uppercase, tracking 0.18em, DM Mono

**Grid** 12 columns, max 1440px, gutter 24px, side padding 32px desktop / 16px mobile. Sections `py-24 lg:py-28` (96px / 112px).

**Nav** 72px (56px mobile). Logo Jost 500 23px tracking 0.06em. Links Jost 300 14px tracking 0.08em opacity 0.88. Active = weight 500 + `inset 0 -1px 0` underline. Transparent at top, paper + hairline once scrolled. No shadows, no rounded cards.

## Narrative (page order)

1. **Hero (Identidade)** — built in Lote 1.
2. **Tese curatorial (Credibilidade)** — manifesto + ACIM quote + `galeria-6.jpeg` (gold relief detail).
3. **Salas (Desejo + Exploração)** — pinned horizontal, three rooms
   - "Um espaço para ver arte de perto"
   - "De novas vozes a nomes consagrados" (Zeno Constantino, Ana Laura B Kamien, Didó, Rafa Tulu, Elvio Nobrega, Dani Braido, Tatá Menotti, Cibelle Amendola, Jamile Elias)
   - "A obra certa para cada projeto" (`galeria-4.jpeg`)
4. **Da publicidade ao ateliê (Segurança)** — founder chapter, portrait `a.png`, YouTube `JA6_u6ZkBpk` behind an ink play facade.
5. **Para onde seguir (Ação)** — three editorial rows: Acervo, Eventos, Curadoria sob medida, hover image preview.
6. **Footer** — `JamileRagdollFooter` (`#contato`), add real contact lines in Lote 3.

## Hero copy (locked)

- Eyebrow `A GALERIA · MARINGÁ, PR`
- H1 *Uma obra* ***original*** (italic) / *muda o ar da sala.*
- Sub "Fundada pela artista Jamile Elias, a RAW reúne nomes consagrados e novas vozes da arte contemporânea brasileira, com curadoria sob medida para arquitetos, designers de interiores e colecionadores."
- Solid CTA **Explorar o acervo** → `/acervo`. Text link **Agendar uma visita** → `#contato`.
- Wall label `Vista da sala principal` / `Rua José do Patrocínio, 558`
- Image `public/assets/galeria-2.jpeg` (949×1535, corridor with track lights and ceramics).

## Media

- Use: `galeria-1..6.jpeg`, acervo prints, `a.png` (transparent portrait).
- Excluded: `galeria-7.jpg` (busy collage), `v.png` (AI poster with baked text), `capa-video-ambientacao-v4.png`.
- All through `next/image`, optimised, with `sizes`.

## Motion

- **Signature 1 "Luz de trilho" (Hero, built).** 1px ink rail draws across the frame top (0.6s) → photo unveils top-down via `clip-path` (1.1s, expo.out) with a warm light wash fading out → H1 lines rise through masks (90ms stagger) → sub and CTAs last.
- **Desktop scroll-to-full-bleed (built).** `min-width: 1024px` + motion allowed only. Hero pins for `+=70%`, frame grows from its column to the full viewport, copy fades. The pin spacer is consumed by the animation, so there is no empty gap; the full-bleed photo hands off directly to the next block (today the footer). Lote 2 should start chapter 2 right after the pin, on paper, with `py-24 lg:py-28`.
- Mobile / reduced motion: static stacked layout, no pin.
- **Signature 2 "Salas" (Lote 2).** Pinned horizontal, reuse `gsap.matchMedia` mechanics from `RawStoryScroll`, vertical stack fallback.
- Motifs: mono wall labels, 1px hairlines, masked line reveals.
- **Banned on `/galeria`:** scroll hijacking (wheel/key `preventDefault`), Caveat, Playfair, YouTube red button, yellow `#facc15` disc, ASCII video, rotated polaroids, >1 solid CTA per viewport, `position: fixed` inside sections (nav is the only exception).

## Component audit (legacy files stay unedited)

- `Header.tsx` → replaced on this route by `GaleriaNav` (shared with `/`, `/eventos`). Future task: unify navs.
- `Manifesto.tsx` → refactor into `GaleriaManifesto` (Lote 2).
- `RawStoryScroll.tsx`, `HorizontalGallery.tsx`, `Acervo.tsx` → refactor into `GaleriaSalas` (Lote 2).
- `FounderStory.tsx`, `Artista.tsx` → refactor into `GaleriaFounder` (Lote 2). `/artista` link is broken, don't reuse.
- `FounderPaintTransition.tsx` (scroll hijack), `PrimeiroOlhar.tsx` (ASCII) → replaced.
- `HookQuestion.tsx`, `Experience.tsx`, `ExperienceArtistaScroll.tsx` → discarded.
- `JamileRagdollFooter.tsx` → keep; only `/galeria` imports it.

## Git

- Commit only `app/galeria/**` and `PROJECT_CONTEXT.md`. Never stage Alisson's edits in `/acervo`, `/`, `Header.tsx`, home 3D files. Never push.

## Learnings

- GSAP: never tween from px to `"100%"` on the same prop (unit conversion snapped the hero frame to full width). Use function-based px end values with `invalidateOnRefresh`.
- Don't let the intro timeline and a scroll timeline animate the same prop on the same element. The intro fades `.g-hero__label span`, the scroll fades `.g-hero__label`.
- The reset must be `:where(.galeria-root) a { color: inherit }`, otherwise it outranks component classes like `.g-btn`.
- Gate 2 measured: pin adds exactly 70vh (1440×900 page = 900 + 630 + 900), the full-bleed frame ends at 0/0/viewport, the footer starts at the fold right after the pin, the ragdoll canvas receives pointer input. Mobile and reduced motion create no pin.
- Full bleed upscales `galeria-2.jpeg` (949px wide source) to ~1430px, so it's slightly soft. A higher-resolution original would fix it.
