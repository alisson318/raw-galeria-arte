# PROJECT_CONTEXT — RAW Galeria de Arte · `/galeria`

Index of locked decisions for the `/galeria` redesign (skill `studio-web-alto-padrao-v2`, V2.4).
Read this file first in every new chat (Lote 2, Lote 3).

## Status

| Lote | Scope | State |
| --- | --- | --- |
| 1 | `GaleriaNav` + `GaleriaHero` (Minimalist White-Cube Gallery Wall) | Built, verified at 1440x820 / 1440x900 / 390x844 |
| 2 | Chapters 2–4 (Tese, Salas, Fundadora) | Part 1 Tese built (`GaleriaManifesto.tsx`, Dec 21). Part 2 (Espaço, Artistas, Projetos) built Dec 21, verified 1440x900 + 390x844, build + slopscan clean. Part 3 Fundadora pending |
| 3 | Chapter 5 (Para onde seguir), footer contact, `npm run build`, Gate 3 | Not started (fresh chat) |

## Direction pivot (Dec 17, 2026)

Replaced the dark exhibition-stage Hero with a calm, museum-grade minimalist **White-Cube Gallery Wall** on warm white (`#F6F5F1`) with crisp ink (`#161513`). Zero clutter: no dark background, no gold italic accents, no progress bars, no 4-tab switcher, no counters, no prev/next arrows, no heavy borders, no shadows.

**Locked palette & tone for `/galeria`:**
- **Gallery wall:** Warm White `#F6F5F1` (artwork frame placeholder `#EAE8E1`)
- **Primary text / solid CTA fill:** Crisp Ink `#161513` (hover `#33302B`)
- **Body / Meta:** `#55514B` / `#7D7870`
- **Hairline:** `rgba(22, 21, 19, 0.10)`
- **Profile A — Galeria.** Serif display (`Newsreader`), sans (`Jost`), mono (`DM Mono`). Artwork first, quiet editorial typography.
- Language PT-BR. **No colons in display or marketing copy.**
- Page rhythm: warm white-cube gallery hero → paper chapters (Lote 2) → black ragdoll footer.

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
- "Primeira galeria de arte contemporânea de Maringá" approved by Alisson on Dec 21, 2026 (used in `GaleriaManifesto`). Still unverified by press.

## Stack

- Next 16.4.6 App Router, React 19.3, Tailwind 4, GSAP 3 + ScrollTrigger + `@gsap/react`. `three` and `motion` are installed but unused on `/galeria`.
- **No Lenis (approved deviation).** Native scroll keeps ScrollTrigger and the ragdoll pointer physics conflict-free.
- Next 16: `next/image` `priority` is deprecated, use `loading="eager"` + `fetchPriority`. Default `qualities` allowlist is `[75]`.
- `app/galeria/page.tsx` is a server component rendering client components.

## Files (all scoped to `/galeria`)

- `app/galeria/layout.tsx` — Newsreader + DM Mono, `.galeria-root`, imports `galeria.css`.
- `app/galeria/galeria.css` — tokens, nav, hero, all under `.galeria-root`.
- `GaleriaNav.tsx` was deleted. The route now uses the shared `Header` (mix-blend-difference) from `app/components/Header.tsx`.
- `app/galeria/_components/GaleriaHero.tsx` — current Hero 3D: `PerspectiveBackground` tunnel + `HeroContent` (motion) + `GalleryOverlay`. Off-limits.
- `app/galeria/_components/GaleriaManifesto.tsx` — Part 1. Off-limits.
- `app/galeria/page.tsx` — `Header` → `GaleriaHero` → `GaleriaManifesto` → (Part 2) → `<div data-nav-tone="dark">JamileRagdollFooter</div>`.
- **Never edit:** `app/components/Header.tsx`, `app/acervo/*`, `app/eventos/*`, `app/page.tsx`, home 3D files, `JamileRagdollFooter.tsx`.

## Tokens (`.galeria-root`)

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F6F5F1` | Warm white gallery wall, nav solid bg |
| `--stone` | `#EAE8E1` | Artwork image placeholders |
| `--ink` | `#161513` | Primary text, solid CTA fill |
| `--muted` / `--body` | `#7D7870` / `#55514B` | Meta / body text |
| `--hairline` | `rgba(22, 21, 19, 0.10)` | Subtle structural dividers & scrolled nav border |

**Fonts:** `--serif` Newsreader 300/400 + italic, `--sans` Jost 300/400/500, `--mono` DM Mono 400.
**Type:** Hero H1 `clamp(2.5rem, 4.6vw, 4.75rem)`, leading 0.98, tracking -0.025em. Body 15px, leading 1.6. Meta 11px mono uppercase, tracking 0.2em.
**Grid:** max 1440px, padding 32px desktop / 16px mobile.
**Nav:** 72px (56px mobile). Same metrics as `/acervo`. Starts transparent over `#F6F5F1` with `#161513` text and active underline on `A Galeria`; on scroll becomes solid `#F6F5F1` + `rgba(22, 21, 19, 0.10)` hairline (and switches to dark glass over `[data-nav-tone="dark"]` footer). Open menu is always paper + ink.

## Hero — Minimalist White-Cube Gallery Wall (built)

- **Palette:** `#F6F5F1` warm white gallery wall, `#161513` crisp ink type & solid primary CTA (hover `#33302B`), `#55514B` body, `#7D7870` mono captions.
- **Copy:** eyebrow `RAW Galeria de Arte · Maringá`; H1 *Uma obra original / muda o ar da sala.* (clean upright Newsreader, no italic/gold accents); concise founder/curation statement; CTAs **Explorar o acervo →** (`#161513` bg / `#F6F5F1` text) → `/acervo`, **Agendar visita** (subtle bottom hairline) → `#contato`.
- **Works (3 calm, cohesive artworks fitting above the fold):**
  1. `galeria-6.jpeg` — *Relevo em Ouro* · `Acervo RAW` (`md:col-span-5`)
  2. `essence-zeno.png` — *Essence* · `Zeno Constantino` (`md:col-span-4`)
  3. `pannellata.png` — *Série Pannellata* · `Jamile Elias` (`md:col-span-3`)
- **Layout:** Quiet two-band `min-h-[100svh]` composition — top 12-column editorial band (7 cols headline + 5 cols statement & CTAs) over a hairline divider and bottom 12-column exhibition wall (`md:h-[40vh] md:min-h-[250px] md:max-h-[390px]`), zero shadows, zero borders, zero progress bars or carousels.

## Media

- Use: acervo prints (`public/assets/acervo/*`), `galeria-1/3/5/6.jpeg`, `galeria-4.jpeg` (Jamile hanging work), `a.png` (portrait).
- `galeria-6.jpeg` crop must stay on the relief (focus `40% 37%`, zoom 2): the wall switch sits at ~55–61% width.
- **Excluded:** `galeria-2.jpeg` as a hero or full-bleed (AC unit, crowd backs); `galeria-7.jpg`, `v.png`, `capa-video-ambientacao-v4.png`. Flat Pantone prints (Peach) only in grids, never alone.
- Acervo sources are only 320–430px wide: keep cards ≤ ~260px CSS height and never full-bleed them.

## Narrative (page order)

1. **Hero (Identidade)** — Vernissage, built.
2. **Tese curatorial (Credibilidade)** — built as `GaleriaManifesto.tsx`. `#F4F3EF` paper, Instrument Serif + Inter Tight, `#C8C4BA` hairlines. Scroll-scrubbed thesis words, full `galeria-6.jpeg` in a clip-path reveal with inner parallax, positioning + 3 principles, ACIM quote. GSAP inside `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`, so reduced motion shows the static final state.
3. **Part 2 (Desejo + Exploração + Ação)** — `GaleriaEspaco`, `GaleriaArtistas`, `GaleriaProjetos`. Replaces the old "Salas" curved-carousel idea and absorbs "Para onde seguir". Plan below.
4. **Part 3 Da publicidade ao ateliê (Segurança)** — founder chapter, `a.png`, `galeria-4.jpeg`, YouTube `JA6_u6ZkBpk` behind an ink play facade. Not started.
5. **Footer** — `JamileRagdollFooter` (`#contato`).

## Part 2 Build Plan (Dec 21, 2026)

**Mode:** Hero stays Modo 2 (3D). Part 2 runs Modo 1 discipline (no WebGL). **Profile A.** Same type and surface as Part 1: `#F4F3EF` paper, Instrument Serif display, Inter Tight body, `#C8C4BA` hairlines, `#161513` ink, `#EAE8E1` stone. Chapter header row reuses Part 1 pattern (`02`, `03`, `04`). Sections sized by content (no `min-h-[100svh]`), `py-24 md:py-28`.

**Scout evidence:** [Southern Guild, Awwwards SOTD](https://www.awwwards.com/sites/southern-guild) (artist list view), [Curatorial+Co.](https://curatorialandco.com/) (gallery + consultancy for built environments), [Indiewalls](https://discover.indiewalls.com/capabilities) (commission flow for designers). BR market clichés to avoid: [Apofenia](https://apofenia.art/pages/arquitetos-designers) 8-item numbered service grids with prazos, [Lincoln Lima](https://www.lincolnlima.com.br/services-1) "mais do que selecionar obras prontas", [Laart](https://laart.art.br/pages/corporativo) "extensão da equipe".

**21st.dev mechanics adopted (rebuilt in GSAP + our tokens):** [Index List Image Gallery](https://21st.dev/@kedhareswer/components/index-list-carousel) → Artistas. [Interactive List Preview](https://21st.dev/@hyperiux/components/interactive-list-preview) → sliding hairline highlight on the active row.

1. **`GaleriaEspaco` — 02 O espaço.** H2 *Paredes inteiras para olhar com calma.* `galeria-1/3/5` as a staggered portrait hang (12-col, 5/4/3, vertical offsets), differential parallax per photo (depth, no clip-path, so it doesn't repeat Part 1). Captions describe what is visible. Text link *Agendar visita* → `/contato`.
2. **`GaleriaArtistas` — 03 Artistas.** H2 *Quem está hoje nas paredes da RAW.* Data from `app/acervo/prints-data.ts` (read-only import, currently 5 artists, 11 works; counts are derived, never hardcoded). Wall = 240 cm wide, same scale for every artist; dimension parsing lives in `artwork-dimensions.ts`. Left index of artists (serif name, techniques, n obras); right a stone "wall" with the active artist's works hung at **relative real scale** from their cm dimensions, mono wall label. Hover/focus/tap switches with clip wipe. Hairline CTA *Explorar o acervo* → `/acervo`. Zeno Constantino excluded (no work in `prints-data`).
3. **`GaleriaProjetos` — 04 Projetos sob medida.** H2 *A obra certa, na medida da parede.* Signature effect: **architect's elevation** (hairline SVG wall 360 cm, sofa 220 cm, floor, dimension lines) with real acervo images placed to scale on a 150 cm hanging axis. Toggle Obra única (Cubo Blue 70×90) / Par (Verte + Peach 60×80) / Conjunto (Pulso 4×23); dimension lines redraw. 3 steps in the Part 1 `dl` hairline pattern. The only solid CTA: *Iniciar um projeto* → `/contato`.

**Commit-sheet.** 1ª ordem: dark luxe gallery with gold serif and masonry. 2ª ordem: brutalist white with giant mono numbers and marquees. Desvio: the architect's own language (elevation, cm, eixo) applied to real works. Background `L ≈ 0.96` (OKLCH of `#F4F3EF`) because the gallery's real walls are textured white under track light. House tells broken: no mono corner labels on photos (captions sit below, Inter Tight), no `01/05` counters or "scroll to explore".

**Confirmed by Alisson (Dec 21):** RAW installs the works on site, and brokers commissions of original works directly with gallery artists. Still no prazos or prices in copy.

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
- SVG draw-on with `pathLength={1}` breaks under `vector-effect: non-scaling-stroke`. Use user-unit stroke widths.
- `prefers-reduced-motion` emulation triggers a pre-existing hydration mismatch in `HeroContent` (`useReducedMotion`). Not Part 2.
- The reset must be `:where(.galeria-root) a { color: inherit }` and CTAs need `.galeria-root a.g-cta` specificity with literal colors.
