# PROJECT_CONTEXT — RAW Galeria de Arte · `/galeria`

Index of locked decisions for the `/galeria` redesign (skill `studio-web-alto-padrao-v2`, V2.4).
Read this file first in every new chat (Lote 2, Lote 3).

## Status

| Lote | Scope | State |
| --- | --- | --- |
| 1 | `GaleriaNav` + `GaleriaHero` (Architectural Exhibition Stage) | Built, verified at 1440/1280/390 |
| 2 | Chapters 2–4 (Tese, Salas, Fundadora) | Not started (fresh chat) |
| 3 | Chapter 5 (Para onde seguir), footer contact, `npm run build`, Gate 3 | Not started (fresh chat) |

## Direction pivot (Dec 17, 2026)

Replaced the tilted-cards `arc-spread-hero` with a locked **Warm Architectural Obsidian (`#0D0C0B`) + Ivory (`#F4F1EA`) + Champagne (`#D6C197`)** exhibition-stage Hero. Upright framed artwork plinth (`aspect-[4/5]`), curtain `clip-path` wipe, subtle pointer parallax, synced museum wall label (*Cartela de Parede*), and 4-item interactive curatorial index with animated hairline progress.

**Locked palette & tone for `/galeria`:**
- **Stage:** Warm Architectural Obsidian `#0D0C0B` (plinth `#151412`, inner stage `#100F0E`)
- **Primary text / solid CTA fill:** Ivory `#F4F1EA`
- **Accent / italic / progress / hover:** Champagne `#D6C197`
- **Profile A — Galeria.** Serif display (`Newsreader`), sans (`Jost`), mono (`DM Mono`). Artwork first, no tilted/scattered cards.
- Language PT-BR. **No colons in display or marketing copy.**
- Page rhythm: dark architectural exhibition-stage hero → paper chapters (Lote 2) → black ragdoll footer.

## 21st.dev reference patterns chosen

Moodboard came from Alisson's pool. Only these mechanics are adopted; visuals are rebuilt in our tokens, no third-party styles.

1. **[Arc Spread Hero](https://21st.dev/@daiwiikharihar/components/arc-spread-hero)** → Hero. A stacked deck fans into an inverted arc with pointer parallax. Fits because RAW's strength is many real canvases of different proportions; the arc frames the headline like a salon hang. Rebuilt in GSAP (no `motion` on this route), plus per-card 3D tilt and hover lift.
2. **[Cloth Peel Reveal](https://21st.dev/@kedhareswer/components/cloth-peel-reveal)** → Hero opening. Reinterpreted as two SVG cloth sheets (linen + taupe) lifting with a sagging edge, like unveiling a work at an opening. No WebGL, so near-zero cost.
3. **[3D Curved Carousel](https://21st.dev/@kedhareswer/components/3d-curved-carousel)** → Lote 2 "Salas" (artist roster). Artworks bent on a cylinder, drag to wander, serif caption per work. Inspect the code at the start of Lote 2; CSS 3D first, Three.js only if needed; vertical stack on mobile.
4. **[CTA Section with Gallery](https://21st.dev/@youcefbnm/components/cta-section-with-gallery)** → Lote 3 "Para onde seguir". Gallery-backed CTA block before the footer. Inspect at the start of Lote 3.

Rejected for now: liquid/helix/WebGL heroes (would compete with the `/` corridor), testimonial carousels (Profile B), signature/string footers (we keep `JamileRagdollFooter`).

## Client facts (verified)

- RAW Galeria de Arte, Maringá, PR. Founder Jamile Elias, visual artist and expografista, moved from advertising to art.
- Press: [Revista ACIM, "Com arte, história e autoria", 20 Oct 2026](https://revista.acim.com.br/revista/45/artigo/488/com-arte-historia-e-autoria). Quote: "As pessoas querem ver a obra de perto, observar a textura e a dimensão."
- CNPJ registry ([MestreGeo](https://mestregeo.com.br/cnpj/pr/maringa/raw-galeria-de-arte-63929557000121)): founded 03/12/2025.
- **Address (approved):** Rua José do Patrocínio, 558, Zona 04, Maringá, PR.
- **WhatsApp:** (44) 99119-3568 `[CONFIRMAR]`. **Email:** `[CONFIRMAR]`. Alisson confirms both before Lote 3.
- Artist roster: Zeno Constantino, Ana Laura B Kamien, Didó, Rafa Tulu, Elvio Nobrega, Dani Braido, Tatá Menotti, Cibelle Amendola, Jamile Elias.
- Do NOT claim "primeira galeria de Maringá" (unverified).

## Stack

- Next 16.4.6 App Router, React 19.3, Tailwind 4, GSAP 3 + ScrollTrigger + `@gsap/react`. `three` and `motion` are installed but unused on `/galeria`.
- **No Lenis (approved deviation).** Native scroll keeps ScrollTrigger and the ragdoll pointer physics conflict-free.
- Next 16: `next/image` `priority` is deprecated, use `loading="eager"` + `fetchPriority`. Default `qualities` allowlist is `[75]`.
- `app/galeria/page.tsx` is a server component rendering client components.

## Files (all scoped to `/galeria`)

- `app/galeria/layout.tsx` — Newsreader + DM Mono, `.galeria-root`, imports `galeria.css`.
- `app/galeria/galeria.css` — tokens, nav, hero, all under `.galeria-root`.
- `app/galeria/_components/GaleriaNav.tsx` — fixed nav, `/acervo` metrics, tone switch via `[data-nav-tone="dark"]`, mobile menu.
- `app/galeria/_components/GaleriaHero.tsx` — "Vernissage" hero.
- `app/galeria/page.tsx` — `GaleriaNav` → `GaleriaHero` → `<div data-nav-tone="dark">JamileRagdollFooter</div>`.
- **Never edit:** `app/components/Header.tsx`, `app/acervo/*`, `app/eventos/*`, `app/page.tsx`, home 3D files, `JamileRagdollFooter.tsx`.

## Tokens (`.galeria-root`)

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F4F3EF` | Paper chapters, text on dark |
| `--stone` | `#E9E7E1` | Image placeholders on paper |
| `--ink` | `#1A1A1A` | Text on paper |
| `--muted` / `--body` | `#6E6B66` / `#4A4744` | Meta / body on paper |
| `--night` | `#12110F` | Hero stage (warm gallery black) |
| `--linen` / `--taupe` | `#E8E2D6` / `#3A332B` | Veil sheets |
| `--gilt` | `#D4B98A` | Italic accent, CTA hover fill, focus ring (from the gold relief) |
| `--paper-soft` / `--paper-dim` | 72% / 60% paper | Body / meta on dark |

**Fonts:** `--serif` Newsreader 300 + italic, `--sans` Jost 300/400/500, `--mono` DM Mono 400.
**Type:** Hero H1 `clamp(2.75rem, 1.1rem + 5.6vw, 7rem)`, leading 0.94, tracking -0.025em. Chapter H2 `clamp(2.25rem, 1rem + 3.4vw, 4.5rem)`. Body `clamp(1rem, 0.94rem + 0.3vw, 1.1875rem)`. Meta 11px mono uppercase, tracking 0.18em.
**Grid:** max 1440px, gutter 24px, padding 32px desktop / 16px mobile. Chapters `py-24 lg:py-28`.
**Nav:** 72px (56px mobile). Same metrics as `/acervo`. Over `[data-nav-tone="dark"]` the text is paper; scrolled over dark it becomes smoked glass `rgba(18,17,15,.72)` + blur; over paper it is solid paper + hairline. Open menu is always paper + ink.

## CTAs (fixed Lote 1 defect)

- `.g-cta--solid`: paper `#F4F3EF` bg, `#12110F` text; hover/focus a gilt fill wipes in, text stays `#12110F` (~10:1).
- `.g-cta--ghost`: smoked bg + 42% paper border, `#F4F3EF` text in every state.
- Selectors are `.galeria-root a.g-cta…` with literal hex per state (`:visited`, `:hover`, `:focus-visible`, `:active`) so no inherited link color can collide. Max one solid CTA per viewport.

## Hero — Architectural Exhibition Stage (built)

- **Palette:** `#0D0C0B` obsidian stage, `#F4F1EA` ivory type & primary CTA, `#D6C197` champagne italic/accent/progress.
- **Copy:** eyebrow `A Galeria · Maringá, PR` + live counter `01 / 04`; H1 *Uma obra* ***original*** (champagne italic) / *muda o ar da sala.*; subheadline (founder & curation); CTAs **Explorar o acervo** (`#F4F1EA` bg / `#0D0C0B` text → hover `#D6C197`) → `/acervo`, **Agendar uma visita** (hairline ghost) → `#contato`.
- **Works (4 verified full-bleed):** `galeria-6.jpeg` (Relevo em Ouro), `essence-zeno.png` (Essence — Zeno Constantino), `damiana.png` (Damiana — Rafa Tulu), `pannellata.png` (Série Pannellata — Jamile Elias).
- **Mechanics:** 12-column grid (7 cols editorial + 4-item curatorial index with `rawHeroProgress` 6500ms bar; 5 cols upright `4/5` plinth with curtain `clip-path` wipe, subtle pointer parallax, synced museum wall label, and prev/next controls). Pauses on hover; respects `prefers-reduced-motion`.
- **Nav:** `GaleriaNav` starts transparent over `#0D0C0B` with `#F4F1EA` links and active underline on `A Galeria`, transitioning to `rgba(13, 12, 11, 0.92)` + `border-white/10` hairline on scroll.

## Media

- Use: acervo prints (`public/assets/acervo/*`), `galeria-1/3/5/6.jpeg`, `galeria-4.jpeg` (Jamile hanging work), `a.png` (portrait).
- `galeria-6.jpeg` crop must stay on the relief (focus `40% 37%`, zoom 2): the wall switch sits at ~55–61% width.
- **Excluded:** `galeria-2.jpeg` as a hero or full-bleed (AC unit, crowd backs); `galeria-7.jpg`, `v.png`, `capa-video-ambientacao-v4.png`. Flat Pantone prints (Peach) only in grids, never alone.
- Acervo sources are only 320–430px wide: keep cards ≤ ~260px CSS height and never full-bleed them.

## Narrative (page order)

1. **Hero (Identidade)** — Vernissage, built.
2. **Tese curatorial (Credibilidade)** — paper. Manifesto + ACIM quote + `galeria-6.jpeg` relief detail, masked reveals.
3. **Salas (Desejo + Exploração)** — 3D curved carousel of works by artist (roster above), `galeria-1/3/5` as room views.
4. **Da publicidade ao ateliê (Segurança)** — founder chapter, `a.png`, `galeria-4.jpeg`, YouTube `JA6_u6ZkBpk` behind an ink play facade.
5. **Para onde seguir (Ação)** — gallery CTA block: Acervo, Eventos, Curadoria sob medida.
6. **Footer** — `JamileRagdollFooter` (`#contato`), real contact lines in Lote 3.

## Motion rules

- Motifs: mono wall labels, gilt italic accent, masked line reveals, tactile 3D tilt with soft spring (`power3`, 0.6–1s).
- **Banned on `/galeria`:** scroll hijacking (wheel/key `preventDefault`), Caveat, Playfair, YouTube red button, yellow `#facc15` disc, ASCII video, >1 solid CTA per viewport, `position: fixed` inside sections (nav is the only exception), rounded "SaaS" cards.

## Component audit (legacy files stay unedited)

- `Header.tsx` → replaced on this route by `GaleriaNav`. Future task: unify navs.
- `Manifesto.tsx` → refactor into `GaleriaManifesto` (Lote 2).
- `RawStoryScroll.tsx`, `HorizontalGallery.tsx`, `Acervo.tsx` → superseded by the curved carousel in `GaleriaSalas` (Lote 2).
- `FounderStory.tsx`, `Artista.tsx` → refactor into `GaleriaFounder` (Lote 2). `/artista` link is broken, don't reuse.
- `FounderPaintTransition.tsx` (scroll hijack), `PrimeiroOlhar.tsx` (ASCII), `HookQuestion.tsx`, `Experience.tsx`, `ExperienceArtistaScroll.tsx` → discarded.

## Git

- Commit only `app/galeria/**` and `PROJECT_CONTEXT.md`. Never stage Alisson's edits in `/acervo`, `/`, `Header.tsx`, `Hero.tsx`, `/eventos`, home 3D files. Never push.

## Learnings

- GSAP parses a CSS `translateY(%)` start state into px `y`. When tweening `yPercent`, also set `y: 0` in both from and to, or the px offset survives.
- A `ResizeObserver` fires once on `observe()`. Guard on a real size change or it fast-forwards the intro.
- React compiler lint rejects `contextSafe` callbacks that read refs. Hover tweens use plain handlers + `closest()`.
- The Cursor embedded browser runs at ~2fps, and GSAP lag smoothing stretches the 3.7s intro to ~100s. For layout QA, emulate `prefers-reduced-motion: reduce` (instant final state); for motion QA, wait for `data-intro="done"`.
- The reset must be `:where(.galeria-root) a { color: inherit }` and CTAs need `.galeria-root a.g-cta` specificity with literal colors.
