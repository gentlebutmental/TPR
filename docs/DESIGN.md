# The Political Review — Design Document

> **Version:** 1.0 · **Date:** June 2025 · **Audience:** Designers, developers,
> founders, and stakeholders evaluating modernisation opportunities.
>
> This document captures the *current* design system as shipped through
> Slices 0 → 4 (Bilingual SEO + Article Workflow + Homepage Curation +
> Breaking News + SEO/AEO Hardening). It is intentionally implementation-
> agnostic in the prose but lists exact file paths/tokens so engineers
> can move from "wanting to change something" to "knowing exactly which
> file or variable controls it" within seconds.

---

## 1. Brand & Editorial Identity

### 1.1 Positioning

| Axis | Position |
|---|---|
| Genre | Political news / opinion (Nepal-focused) |
| Voice | Independent, analytical, calmer than tabloid, sharper than wire-copy |
| Distribution | **Facebook-first** (primary), website second, newsletter third |
| Primary language | Nepali (`/ne`) is the default; English (`/en`) is a parallel sibling, not a translation afterthought |
| Mascot | Stylised primate with a pen — editorial, slightly wry, anti-corporate |
| Founder/Author | Ramesh K. Bista (single editorial voice for prototype) |

### 1.2 Logo lockup

- **Mark:** `/public/images/tpr-logo.svg` (transparent SVG, blends with the navy page)
- **Wordmark:** `THE POLITICAL REVIEW` set in Playfair Display, always English caps
- **Tagline (NE):** `नेपाली राजनीति, गहिरो विश्लेषण`
- **Tagline (EN):** `Nepali Politics, Analyzed`
- Mark and wordmark sit as **sibling elements side-by-side**, not stacked
- Component: `components/site/Logo.js` — variants: `header` (88px), `headerMobile` (48px), `footer` (80px), `admin` (48px), `compact` (36px), `iconOnly` (40px)

### 1.3 Theme name

**Kathmandu Midnight.** Editorial dark theme — deep navy base, parchment-soft body text, antique-gold accents. Designed to read calmly in low-light commuting on mobile and to look premium against Facebook's white feed.

---

## 2. Design Tokens

All tokens live in **`app/globals.css`** (Kathmandu Midnight CSS variables) +
**`tailwind.config.js`** (shadcn HSL bridge). One source of truth.

### 2.1 Colour palette

| Token | Value | Role |
|---|---|---|
| `--km-base` | `#0B1120` | Page background ("midnight") |
| `--km-deep` | `#080D18` | Footers, breaking-strip, contrast wells |
| `--km-card` | `#111827` | Cards, callout boxes, admin panels |
| `--km-elev` | `#1a2435` | Elevated surfaces (hovered admin rows) |
| `--km-gold` | `#BF9B30` | Brand accent — eyebrows, links, CTAs |
| `--km-gold-light` | `#FCD34D` | Hover, saffron highlight, focus emphasis |
| `--km-text` | `#F3F4F6` | Body copy, headlines |
| `--km-text-secondary` | `#CBD5E1` | Excerpts, meta lines |
| `--km-text-muted` | `#94A3B8` | Bylines, timestamps, divider dots |
| `--km-border` | `rgba(191,155,48,0.22)` | Soft gold hairlines (default border) |
| `--km-border-strong` | `rgba(191,155,48,0.45)` | Hover/focus border |

**Editorial signal colours** (not in the global palette, used contextually):

| Use | Value |
|---|---|
| Breaking pill | `bg-red-700` text white |
| Developing pill | `bg-amber-500` text zinc-950 |
| Live pill | `bg-emerald-600` text white |
| Update pill | `bg-gold` text navy |
| Preview banner | `bg-amber-500` text zinc-900 |
| Facebook blue | `#1877F2` (FB share button only) |

> **Modernisation note:** gold (`#BF9B30`) is muted compared to peers like Caravan,
> The Atlantic, Rest of World. Bumping its luminance ~10 % or introducing a second
> accent (a single saturated colour for live-video) would feel current without
> destroying the editorial restraint.

### 2.2 Typography

| Stack | Source | Used for |
|---|---|---|
| **Editorial serif** | Playfair Display (font var `--font-editorial`) | All `<h1>`–`<h3>`, hero titles, article body display, wordmark |
| **UI sans** | Inter (`--font-ui`) | Body copy in EN, nav, buttons, eyebrows, metadata, forms |
| **Devanagari serif** | Noto Serif Devanagari / Mukta fallback (`--font-devanagari`) | All text inside `:lang(ne)` (body + headings) |

#### 2.2.1 Editorial type scale (Slice 5 refinement)

| Class | Spec (English target) | Use |
|---|---|---|
| `.editorial-h1` | **52 px / line-height 1.1 / letter-spacing −0.02em / weight 700** (`clamp(36px, 5.6vw, 52px)`) | Article H1, featured hero, category H1, contact H1, editor's-desk H1 |
| `.editorial-h2` | **32 px / line-height 1.15 / letter-spacing −0.01em / weight 700** (`clamp(26px, 3.6vw, 32px)`) | Section headers ("Secondary Stories", "More in National"), Editor's Desk callout, Newsletter heading |
| `.editorial-h3` | **24 px / line-height 1.2 / letter-spacing −0.005em / weight 600** (`clamp(20px, 2.4vw, 24px)`) | Default ArticleCard headline |
| `.editorial-meta` | **13 px / line-height 1.4 / `--km-text-muted` colour** | Article byline + date strip, card byline + date strip |
| Body | 16 px / line-height 1.6 / `--km-text` | Article paragraphs, excerpts (unchanged) |

> **Devanagari override.** Inside `:lang(ne)`, every `editorial-h*` class drops
> its negative letter-spacing (Devanagari ligatures don't tolerate condensed
> tracking) and softens line-height by `+0.10` to make room for stacked
> diacritics. Implemented in `globals.css` — no per-component branching needed.

**Critical rule:** typography is selected with the CSS `:lang(ne)` pseudo-class,
which traverses up to the `lang="ne"` attribute set per-route in
`app/[lang]/layout.js`. **You do not pick the Devanagari font in JS** — set
the right `lang` attribute and CSS picks the right font automatically.

**Bilingual line-height differences** (intentional, not a bug):

| | EN | NE |
|---|---|---|
| Default `line-height` | 1.6 | **1.85** |
| Paragraph `line-height` | 1.6 | **1.9** |
| Minimum body size | 16 px | **15 px floor** (Devanagari needs more vertical space) |
| Letter-spacing on eyebrows | `0.32em` | `0.18em` (Devanagari can't take English's tight tracking) |
| Nav label transform | `uppercase` | `none` (Devanagari has no case) |

### 2.3 Spacing & layout

- **Container max-width:** `max-w-7xl` (≈ 1280 px) for editorial content;
  `1400 px` ceiling via Tailwind `container` plugin for very wide hero rows.
- **Horizontal page padding:** `px-4` mobile, scales to `px-6` on `md`,
  rarely `px-8` on full-bleed admin shells.
- **Vertical rhythm:** sections separated by `mt-14` (≈ 56 px); section
  headers carry a `border-b border-gold-soft pb-3`; sub-sections use
  `mt-8` / `mt-10`.
- **Card grid:** **`.editorial-grid` utility** (Slice 5) — cards tile in a CSS
  grid with `gap: 1px` over a `--km-border` backdrop, so adjacent tiles share
  a single 1px gold hairline. Replaces the older `gap-6` whitespace pattern.
  Lift-hover is suppressed in this context and replaced with a subtle
  `bg-navy-elev` surface change so tiles stay in their cells.
- **Card padding:** `.card-pad-tight` = 16 px (Slice 5). Replaces the
  previous `p-6` (24 px) inside ArticleCard's default size.
- **Article max-width:** body text is constrained to `max-w-4xl` so line
  length stays at the editorial ideal 60–75 characters.

### 2.4 Radius, borders, shadows

- **Radius:** `--radius: 0.375rem` (≈ 6 px). Kept small to feel "newspaper-like",
  not "app-like".
- **Hairline border:** `border border-gold-soft` is the workhorse — it gives
  cards definition against the navy without screaming.
- **Box shadows:** used sparingly, ONLY on `.card-km:hover`:
  `0 18px 40px -22px rgba(0,0,0,0.7), 0 0 0 1px rgba(191,155,48,0.15) inset`.
- **Gradients:** thin gold via-line (`from-transparent via-gold to-transparent`)
  is the signature flourish — used above the footer, around CTAs, at section
  thresholds. Image overlays use a single `to-t from-#0B1120` gradient so the
  hero copy stays legible.

### 2.5 Motion

| Animation | Where | Easing / Duration |
|---|---|---|
| Card lift | `.card-km:hover` | `translateY(-3px)` over 240 ms, cubic `0.2,0.7,0.2,1` |
| Image zoom | `.card-img-zoom` inside `.card-km:hover` | `scale(1.04)` over 600 ms, slight `brightness(0.92)` |
| Hero scale | Featured hero on home page | `scale(1.04)` over 700 ms |
| Pulse | "Live" pill icon | Tailwind `animate-pulse` |
| Scroller | Breaking strip arrows | `scrollBy({ behavior: 'smooth' })` |

> Motion is the design system's understated layer. It exists; it never grandstands.

---

## 3. Component Inventory

### 3.1 Site (public) components — `/components/site/`

| Component | Purpose | Notes |
|---|---|---|
| `Logo.js` | Brand mark lockup with 6 size variants | Path centralised via `site.logo` in siteConfig |
| `Header.js` | Top bar, primary nav, language switch, search button, social row | Client component (sheet menu uses Radix Dialog) |
| `Footer.js` | 4-column brand + departments + publication + contact | Server component |
| `HomeContent.js` | Homepage section orchestrator | Reads `homepage_config` for section order |
| `ArticleCard.js` | Default card for grids | Three sizes: `lg`, `md`, `sm` (sm is the horizontal "list" variant) |
| `ArticleView.js` | Full server-rendered article body | Renders for crawlers; subscribes to no state |
| `ArticleToc.js` | Sticky table-of-contents (Slice 5) | Desktop right rail + mobile accordion; scrollspy via IntersectionObserver; threshold-gated |
| `ArticleResolver.js` | Client overlay for admin localStorage edits | Falls back to 404 view when unresolved |
| `BreakingNewsStrip.js` | Horizontal scroller of active breaking items | Card carries pill, title, summary, CTA |
| `CategoryContent.js` | Category page (with editorial intro block) | Client store hooked for live admin overlay |
| `FacebookCard.js` | FB-style preview card with likes/comments/shares | Used in admin previews and FB section placeholder |
| `FormattedDate.js` | Hydration-safe date formatter | Renders nothing on server, fills on client |
| `LangSync.js` | Sets `<html lang>` on client | Prevents hydration mismatch |

### 3.2 Admin components — `/components/admin/`

| Component | Purpose |
|---|---|
| `AdminGate.js` | Mock password gate (`admin123`); persists in sessionStorage |
| `ArticleForm.js` | Bilingual article editor with separate publish toggles |
| `BreakingNewsForm.js` | Pill/label + bilingual title/summary + scheduling window |
| `DateTimePicker.js` | Compact date+time pair (no calendar overlay) |
| `HeroImagePicker.js` | URL field + live preview |
| `TagInput.js` | Comma-driven tag chips |

### 3.3 shadcn/ui primitives (47 files) — `/components/ui/`

Currently used: `button`, `card`, `dialog`, `sheet`, `tabs`, `select`,
`switch`, `textarea`, `tooltip`, `accordion`. Everything else is shipped
unused but available — modernisation can pull from this pool before
inventing new patterns.

---

## 4. Page Inventory & Templates

### 4.1 Public route map

```
/                                    →  308 redirect to /ne
/[lang]                              →  Homepage           (curated by admin)
/[lang]/[category]                   →  Category index     (national/international/sports)
/[lang]/articles/[slug]              →  Article detail
/[lang]/editors-desk                 →  Founder/editor page
/[lang]/contact                      →  Contact page
/sitemap.xml                         →  Seed-only sitemap
/robots.txt                          →  Disallows /admin, /api, ?preview=
```

### 4.2 Admin route map

```
/admin                               →  Dashboard          (article list overview)
/admin/articles                      →  Article list
/admin/articles/new                  →  Create article
/admin/articles/[id]/edit            →  Edit article
/admin/breaking-news                 →  Breaking news list
/admin/breaking-news/new             →  Create item
/admin/breaking-news/[id]/edit       →  Edit item
/admin/homepage                      →  Homepage curation (featured + secondaries + order)
/admin/settings                      →  Reset overlay, prototype info
```

### 4.3 Homepage template — section order (configurable in admin)

```
┌─────────────────────────────────────────────────────────────────┐
│ Breaking News Strip            (optional, time-windowed)        │
├─────────────────────────────────────────────────────────────────┤
│ Featured Hero                  (1 article, 16:9 wide)           │
├─────────────────────────────────────────────────────────────────┤
│ Secondary Stories              (3 cards in a row)               │
├─────────────────────────────────────────────────────────────────┤
│ Latest News                    (section header + grid of 3)     │
├─────────────────────────────────────────────────────────────────┤
│ National                       (section header + grid of 3)     │
├─────────────────────────────────────────────────────────────────┤
│ International                  (section header + grid of 3)     │
├─────────────────────────────────────────────────────────────────┤
│ Sports                         (section header + grid of 3)     │
├─────────────────────────────────────────────────────────────────┤
│ Editor's Desk callout          (founder bio CTA)                │
├─────────────────────────────────────────────────────────────────┤
│ Facebook Newsletter CTA        (follow + subscribe split)       │
└─────────────────────────────────────────────────────────────────┘
```

Sections can be toggled and reordered via `/admin/homepage`. The hero is the only
section that publishes exactly one item; everything else publishes a list.

### 4.4 Article detail template

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back to latest                                                │
│ [ NATIONAL ]   ← category chip, links to /[lang]/[category]     │
│                                                                 │
│ # Headline in editorial serif (h1, 3xl → 5xl)                   │
│                                                                 │
│ Ramesh K. Bista  •  June 18, 2025  •  Updated: June 18, 2025    │
│                                                                 │
│ ┌─ "This article is also available in Nepali — Read in Nepali ─┐│
│ └───────────────────────────────────────────────────────────────┘│
│                                                                 │
│ [── hero image, 16:9, language-specific alt ──────────────────] │
│                                                                 │
│ Excerpt paragraph in serif xl-2xl (the "stand-first")           │
│                                                                 │
│ Body paragraphs in 16-18px (15 px floor for Devanagari)         │
│                                                                 │
│ #civil-service #reform #singha-durbar  ← tag chips              │
│                                                                 │
│ SHARE  [Facebook]  [X]  [Copy link]                             │
│ ┌─ Facebook caption preview (for the editor / for sharing) ───┐ │
│ └──────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘

More in National
[card] [card] [card]
```

### 4.5 Category page template

```
EYEBROW: "Category"
H1: National (bilingual label)

seoDescription paragraph (≤ 3 lines)

▌ Editorial intro paragraph (NE+EN), bordered with a gold-soft left line.

[ Other sections ]  ← nav, horizontal chip row

3-column grid of cards (full bleed of max-w-7xl)
```

---

## 5. Information Architecture & Visibility Rules

### 5.1 The Sacred Visibility Rule

> **A translation is visible only when its `publishStatus === "published"`.**

This rule governs every public surface:

- **Hreflang alternates** — emitted only for published translations.
  `x-default` is added only when at least one alternate exists; otherwise omitted.
- **Sitemap** — `/sitemap.xml` emits each article URL only under the language
  where it is published.
- **Article pages** — `/en/<NE-only-slug>` returns **real HTTP 404**, not a soft
  client view; `/ne/<draft-slug>` returns 404 unless `?preview=1`.
- **JSON-LD** — `NewsArticle` is emitted only for published seed articles.
- **OG tags** — alternateLocale appears only when alternate translation exists.

### 5.2 Language switcher behaviour

- Homepage and the static-mirrored pages (`/national`, `/international`,
  `/sports`, `/contact`, `/editors-desk`) switch 1:1 between languages.
- An article without an EN translation shows the language switcher pointing
  to `/en` (homepage), not to a fake EN article URL.
- The decision is centralised in `Header.js` via
  `SWITCHABLE_STATIC_PATHS` + `getAlternateSlug` from `lib/articles`.

---

## 6. Editorial Conventions (visual rhetoric)

These are the small choices that give the design its newsroom feel; they
are easy to violate accidentally during modernisation.

### 6.1 Eyebrows (kickers)

- Always uppercase (English) or natural case (Nepali).
- 10 px, letter-spaced (`0.32em` EN / `0.18em` NE), gold, bold.
- Use sparingly: one per section, never on cards.
- Class: `.eyebrow`.

### 6.2 Section headers

- Editorial serif, `text-2xl md:text-3xl`, white, bold.
- Always sit on a `border-b border-gold-soft pb-3`.
- "View all" link is muted, sans, uppercase, with an `ArrowRight` icon.

### 6.3 Card affordance

- Cards have **only one** affordance: the hairline gold border.
- Hover lifts the card slightly and brightens its border.
- Image inside the card subtly zooms.
- No card-level CTA buttons. The entire card is the link.

### 6.4 Buttons

| Class | Use | Rule |
|---|---|---|
| `.btn-gold` | Primary CTA (subscribe, publish) | One per visible region |
| `.btn-ghost-gold` | Secondary CTA (Follow on FB, Editor's Desk) | Never inside a card |
| Plain text link | Tertiary (View all, Back to latest) | Always paired with an icon |

### 6.5 Iconography

Library: **lucide-react** only. Stroke width default. Icons sit on the
gold accent or text-muted scale — never coloured arbitrarily. Brand
icons (Facebook, X, YouTube, Instagram) keep their brand strokes for
share/follow contexts.

---

## 7. Responsive Behaviour

### 7.1 Breakpoints

Tailwind defaults are used as-is: `sm` 640, `md` 768, `lg` 1024,
`xl` 1280, `2xl` 1536.

### 7.2 Mobile-first decisions

- Header collapses to: logo + wordmark (smaller) + language switch + hamburger.
- The hamburger opens a `Sheet` (right-edge drawer) with the full nav.
- The publication tagline drops below the wordmark on `< md`.
- Article hero is `aspect-[4/3]` on mobile, expands to `aspect-[16/9]` on tablet,
  `aspect-[16/8]` on desktop.
- Breaking strip group header is hidden `< md`; only cards visible.
- Section grids: 1 col → 2 col on `md` → 3 col on `lg`.

### 7.3 Touch targets

Minimum 40 × 40 effective tap area on all nav, language switch, and
breaking-strip scroll buttons. Card hit areas are entire cards.

---

## 8. Accessibility Baseline

- **Landmarks:** `<header>`, `<main id="main-content">`, `<nav aria-label>`,
  `<footer>` on every public page.
- **Skip-to-content** link rendered as the first element in `app/[lang]/layout.js`;
  only visible on keyboard focus.
- **Language attributes:** `lang="ne"` set at the root of every `/ne` page;
  English wordmarks carry `lang="en"` even on `/ne` so screen readers use the
  right voice.
- **Alt text:** images use language-specific `translations[lang].imageAlt`
  with the title as fallback. The logo carries a localized alt.
- **Focus styles:** custom `.focus-gold` utility — 2 px gold outline,
  2 px offset. Applied to form inputs and the share buttons.
- **Hydration safety:** `FormattedDate` and the language switcher use
  `suppressHydrationWarning` only where genuinely needed (locale-specific
  numeral rendering).

### Known a11y debt (modernisation candidates)

- Carousel scroller in breaking strip is keyboard-scrollable but does not
  yet expose `aria-roledescription="carousel"`.
- Forms in admin do not always associate `<label>` via `htmlFor`.
- Colour contrast is excellent for body text but the **muted secondary on navy
  card** (`#94A3B8` on `#111827`) is at the AA edge — fine but worth tightening
  if WCAG 2.2 AA is a goal.

---

## 9. SEO / AEO Surface (current state)

- **Localized metadata** per page via `lib/seo.js`. OG image carries
  `width=1200`, `height=630`, localized `og:image:alt`. Twitter card:
  `summary_large_image`.
- **Hreflang** strictly respects publish status; `x-default` only when alternate exists.
- **JSON-LD** Organization, WebSite, NewsArticle, BreadcrumbList, CollectionPage
  emitted via `lib/jsonld.js` — `compact()` strips empty fields so we never
  emit fake data.
- **Sitemap** is seed-only, server-rendered, per-language published-only.
- **Robots** disallows `/admin/*`, `/api/*`, `*?preview=*`.
- **Crawlable article body** — `ArticleView` server-renders the full body,
  hero image, tags, share row, related articles, even before client hydration.

---

## 10. Tech Stack & Architecture (at a glance)

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + shadcn/ui primitives |
| Icons | lucide-react |
| Data layer (prototype) | Service / Repository pattern, mocked in `localStorage` |
| Fonts | Playfair Display, Inter, Noto Serif Devanagari (via `next/font`) |
| Hosting (prototype) | Internal preview env, supervisor-managed Next dev |
| Hosting (planned) | Vercel or container deploy with FastAPI/Mongo backend |
| State | Hooks; live admin overlays via custom `tpr:*` events on `window` |

### 10.1 Repository pattern (important for any data change)

```
UI Component  →  /lib/services/<service>.js   (thin orchestrator)
                       │
                       ▼
              /lib/repositories/<entity>Repository.js   (facade)
                       │
                       ▼
       /lib/repositories/mock<Entity>Repository.js     (localStorage + seed)
                                                       (future: HTTP adapter)
```

Files of note for anyone modernising data:

- `/lib/repositories/seedArticles.js` — canonical articles
- `/lib/repositories/seedBreakingNews.js` — breaking news items
- `/lib/repositories/seedHomepageConfig.js` — homepage section order + featured
- All three are **server-readable**; the mock repo overlays `localStorage` on top
  only in the browser.

---

## 11. Modernisation Opportunities

Pure observations — not recommendations to act on now.

### 11.1 Low effort, high impact

1. **Lighten gold by 8–10 %** on hover only — increases tactile feel without
   changing the resting state. One CSS variable change.
2. **Replace the static gold via-lines with a subtle animated shimmer** behind
   "Live" sections. ~5 lines of CSS.
3. **Use AspectRatio from shadcn** on every image surface — it's installed
   but unused; would eliminate the few remaining "layout-shift on image-load"
   moments.
4. **Add a "Reading time" badge** in article meta (compute from `body.length`).
   Common pattern in modern long-form publications.
5. **Sticky article TOC for long pieces** (`> 8 body paragraphs`). Pulls
   readers deeper.

### 11.2 Medium effort

1. **Variable fonts.** Playfair Display VF + Inter Variable cuts 2 font
   weight files and unlocks fluid type scales.
2. **Container queries** on the article grid so a 2-column embedded card
   row can opt into 1-column without media-query gymnastics.
3. **View Transitions API** between article detail and category index —
   the headline morphs in place, very modern, low-cost in Next 15.
4. **Light-theme toggle.** The design is committed to dark, but a
   reader-controlled light mode would be a courtesy (especially in NE
   markets where many readers come from white-background Facebook).
5. **Convert breaking strip to a CSS-only marquee with hover-pause** —
   removes the JS scroll-button code.

### 11.3 Larger initiatives

1. **Editorial CMS swap-in** — once the FastAPI/Mongo backend lands,
   the repository façade flips to HTTP. UI does not change. Tracked
   in `docs/backend-implementation-guide.md`.
2. **Image pipeline** — every `<img>` currently lazy-loads the original
   URL. Moving to `next/image` + a `loader` (Cloudinary or Imgix) would
   ship correctly-sized images per breakpoint, automatic AVIF/WebP, and
   a real LCP win on mobile.
3. **Real-time updates over WebSocket** — currently the breaking strip
   refreshes by polling every 60 s and on overlay events. Production
   should swap to a tiny server-sent-events endpoint.
4. **Facebook Graph integration** — the FB section is a placeholder.
   Wiring it to the real Graph API (`/{page-id}/posts?fields=...`)
   would close one of the loudest "MOCKED" notes in the project.
5. **AEO answer-block layer** — short, structured "TL;DR" blocks above
   the body that map naturally to Google's AI Overview format. Schema-org
   `Question` / `Answer` JSON-LD could be added without redesigning the
   reader UI.

---

## 12. What NOT to change (without a discussion)

1. **The visibility rule** (§5.1). It is sacred — many parts of the
   codebase rely on it.
2. **Devanagari typography overrides** in `globals.css`. They look
   verbose but each rule fixes a real bilingual rendering issue.
3. **`lib/seo.js` + `lib/jsonld.js` hreflang/alternate logic.**
   Changes here ripple into Google's crawlers; test with the
   backend-curl pipeline before deploying.
4. **The sitemap = seed-only rule.** The prototype's localStorage edits
   must never leak into a public crawler view.
5. **Repository pattern boundaries.** Every UI component reads through
   `services/*`, never the repos directly. Keeping this discipline is
   what lets us swap to FastAPI later without UI churn.

---

## 13. File Index for Quick Navigation

> Source code lives under `/app/src/`. Tool configs (`next.config.js`,
> `tailwind.config.js`, `package.json`, `jsconfig.json`,
> `postcss.config.js`, `components.json`) stay at `/app/` root per
> Next/Yarn/PostCSS conventions. The `@/` alias resolves to
> `./src/*` so all imports continue to work as `@/components/...`,
> `@/lib/...`, `@/hooks/...`.

| Want to change… | Open this file |
|---|---|
| Colour palette / fonts | `src/app/globals.css` + `tailwind.config.js` |
| Logo asset / variants | `public/images/tpr-logo.svg` + `src/components/site/Logo.js` |
| Homepage section order | `src/lib/repositories/seedHomepageConfig.js` |
| Public header / nav | `src/components/site/Header.js` + `src/lib/siteConfig.js` |
| Footer | `src/components/site/Footer.js` |
| Article detail layout | `src/components/site/ArticleView.js` |
| Article card | `src/components/site/ArticleCard.js` |
| Sticky TOC | `src/components/site/ArticleToc.js` + `src/lib/articleBody.js` |
| Relative time | `src/components/site/RelativeTime.js` |
| Category intro copy | `src/lib/categoryIntros.js` |
| Breaking strip card | `src/components/site/BreakingNewsStrip.js` |
| Open Graph / hreflang | `src/lib/seo.js` |
| JSON-LD payloads | `src/lib/jsonld.js` |
| Sitemap | `src/app/sitemap.js` |
| Robots | `src/app/robots.js` |
| Admin gate | `src/components/admin/AdminGate.js` |
| Admin article form | `src/components/admin/ArticleForm.js` |
| Seed content (articles) | `src/lib/repositories/seedArticles.js` |
| Seed content (breaking) | `src/lib/repositories/seedBreakingNews.js` |
| `@/` alias mapping | `jsconfig.json` |

---

## 14. Appendix — Glossary

- **Seed article** — an article that ships with the codebase in
  `seedArticles.js`. Visible to crawlers via SSR.
- **Overlay article** — an article that exists only in the editor's
  browser localStorage. Visible only inside that browser; never in
  the sitemap or in server-rendered HTML.
- **Sacred visibility rule** — a translation is only public when
  `publishStatus === "published"`. See §5.1.
- **Lockup** — the brand mark + wordmark composition.
- **Eyebrow** — small uppercase label above a heading (a.k.a. "kicker").
- **AEO** — Answer Engine Optimisation: writing pages so Google's AI
  Overview, Perplexity, etc. can extract clean answers.


## 17. Long-form Table of Contents (Slice 5)

Long article detail pages now render a sticky Table of Contents that
auto-generates from H2 markers in the body.

### 17.1 Layout

- **Desktop (≥ 1024 px / `lg`):** the article body is wrapped in a CSS
  grid `[minmax(0,1fr) 260px]` with `gap-12`. The right column holds
  the TOC as a `sticky top-[100px]` rail with a `border-l border-gold-soft`
  spine and an `IN THIS ARTICLE` / `यो लेखमा` gold eyebrow.
- **Mobile (< 1024 px):** the same TOC is rendered as a shadcn
  `Accordion` placed inside the article, between the excerpt and the
  body. Collapsed by default; tapping the header (`In this article`
  label + list icon) expands the list.
- The TOC list is wrapped in shadcn `ScrollArea` with `maxHeight: 70vh`
  so very long TOCs scroll independently of the page.

### 17.2 Type & colour

| Element | Spec |
|---|---|
| Section label ("In this article") | 11 px Inter, bold, uppercase, `tracking-[0.28em]`, gold |
| TOC item text | 14 px Inter, `--km-text-muted` resting, `--km-gold` when active |
| TOC item number | 11 px tabular-nums (`01`, `02`, …) |
| Active item indicator | `border-l-2 border-gold` on the link |
| Hover (inactive) | border `border-gold-soft`, text `--km-text-secondary` |

### 17.3 Visibility threshold

Render only when the article meets BOTH conditions:

| Language | Min word count | Min H2 markers |
|---|---|---|
| English | **≥ 800** (the requested spec) | **≥ 2** |
| Nepali | **≥ 500** (≈ same reading time at typical Devanagari word density) | **≥ 2** |

Word count is whitespace-tokenised across the body (paragraphs + H2 text).
Articles below the threshold render with no TOC, no grid wrapper —
identical to the pre-Slice-5 layout.

### 17.4 Authoring convention

Editors mark a section heading by prefixing a body paragraph with
`## ` (Markdown-style). Example, in `seedArticles.js`:

```js
body: [
  "Lead paragraph…",
  "Supporting paragraph…",
  "## What the timeline actually proposes",
  "Body of that section…",
  "## Why the provinces are uneasy",
  "Body of that section…",
]
```

Nothing else changes about authoring. Paragraphs without the prefix
continue to render as `<p>`; H2 markers render as `<h2 id="…" class="editorial-h2 scroll-mt-24">`.

### 17.5 Anchor IDs

- Latin H2 text → kebab-case ASCII slug
  (`"What the timeline actually proposes"` → `#what-the-timeline-actually-proposes`).
- Devanagari H2 text → slugifies away, falls back to `#section-N`.
- Duplicate slugs auto-suffix `-2`, `-3`, …
- Every H2 carries `scroll-mt-24` (≈ 96 px top offset) so anchor jumps
  land below the sticky header.

### 17.6 Scrollspy

- `IntersectionObserver` with `rootMargin: '-15% 0px -70% 0px'` — a
  heading becomes active as soon as it enters the top 15 % of the
  viewport, which feels slightly ahead of the reader's eye.
- The active section's link gets `border-l-2 border-gold` + `text-gold`.
- All TOC anchor links also exist in the server-rendered HTML, so
  crawlers can follow internal section anchors without JS.

### 17.7 Implementation files

| File | Role |
|---|---|
| `lib/articleBody.js` | Parser: `## ` → H2 nodes + TOC items + word count + threshold decision |
| `components/site/ArticleToc.js` | Client component: scrollspy + sticky/accordion render |
| `components/site/ArticleView.js` | Wraps article in 2-column grid when `hasToc`; renders H2 anchors with IDs |
| `components/ui/scroll-area.jsx` | shadcn ScrollArea (existing, unchanged) |
| `components/ui/accordion.jsx` | shadcn Accordion (existing, unchanged) |
| `lib/repositories/seedArticles.js` | First article extended to demonstrate the feature (910 EN / 527 NE words, 4 H2s) |

No new dependencies were added.

### 17.8 Production follow-ups

- Allow editors to opt out of the TOC for any article (e.g. a
  `showToc: false` flag in the article record) — useful for op-eds
  that hit the word threshold but should read as a single flow.
- Promote H3 inside-section markers (`### `) into a nested TOC level
  once any seed article uses them.
- When the FastAPI/Mongo backend ships, persist `wordCount` server-side
  rather than recomputing on each render.


## 18. ArticleCard — High-Density Refactor (Slice 6)

### 18.1 Spec

| Concern | Implementation |
|---|---|
| Thumbnail | shadcn `AspectRatio` `ratio={16/9}` (no aspect-ratio drift, no layout shift). |
| Headline | `editorial-h3` (default) / `editorial-h2` (`size="lg"`), **clamped to 2 lines with ellipsis** via `line-clamp-2`. |
| Meta row | Single line: `<Section> · <X min read> · <Y ago>`. 13 px (`.editorial-meta`), category bolded in gold, `·` dividers in muted gold. |
| Border | 1 px `var(--km-border)` at rest. `box-shadow` removed entirely. |
| Hover | Border transitions to `var(--km-gold)` over 220 ms; headline brightens to `text-gold-light` via `group-hover`; thumbnail subtly zooms via `.card-img-zoom`. No `translateY`, no shadow. |
| LIVE badge | When `article.isBreaking === true`: a 3 px red `border-left` (`rgb(220 38 38)`) on the card + an animated red dot (`animate-ping`) + the localized `LIVE` / `लाइभ` label inside the card content. The red left edge is preserved on hover; the other three sides still transition to gold. |
| Applies to | Homepage grid, category page grid, related-stories module under article detail. All go through `<ArticleCard>`. |

### 18.2 New helpers

- **`lib/articleBody.js → estimateReadingTime(body, lang)`**
  English: 250 wpm. Nepali: 180 wpm (slower glyph density). Floors at 1 min so a card never reads "0 min".
- **`components/site/RelativeTime.js`** — client component that renders
  `"4 hours ago"` / `"४ घण्टा अघि"`. SSR fallback is the absolute date
  to avoid hydration mismatches. Refreshes every 60 seconds.
  English uses native `Intl.RelativeTimeFormat`. Nepali uses an
  explicit Devanagari unit map (the bundled runtime ICU data does
  not always contain `ne-NP` plural forms; the manual map guarantees
  correct output).

### 18.3 Editorial grid revision

The Slice-5 "parent-bg-shows-through-1px-gap" tile trick was replaced
because it prevented per-card border hover transitions. The grid now
uses `gap: 0` and lets each card own its `border border-gold-soft`.
Adjacent cards' borders abut into continuous hairlines; on hover, the
hovered card lifts its z-index (`z-5`) so its gold border wins over
neighbours. Visually identical to before; semantically each card is
its own bordered region.

### 18.4 CSS surface area

```css
.card-km {
  background-color: var(--km-card);
  border: 1px solid var(--km-border);
  transition: border-color 220ms ease, background-color 220ms ease;
}
.card-km:hover { border-color: var(--km-gold); }
.card-km:hover .card-img-zoom { transform: scale(1.03); filter: brightness(0.96); }

.card-km[data-live="true"] {
  border-left-width: 3px;
  border-left-color: rgb(220 38 38);
}
.card-km[data-live="true"]:hover {
  border-top-color: var(--km-gold);
  border-right-color: var(--km-gold);
  border-bottom-color: var(--km-gold);
  border-left-color: rgb(220 38 38);
}

.editorial-grid { display: grid; gap: 0; }
.editorial-grid > .card-km:hover { position: relative; z-index: 5; }
```

### 18.5 Verification

- Homepage, category, related-stories all render the new card.
- LIVE badge visible on the flagship breaking article in both
  languages with localized label and Devanagari numerals.
- Meta row reads "राष्ट्रिय · 3 मिनेट पाठ · ११ महिना अघि" on /ne, and
  "National · 3 min read · 11 months ago" on /en.
- Zero regressions: all 8 SSR routes return correct status codes,
  JSON-LD intact, hreflang sacred rule intact, sitemap unchanged.
- Lint clean; no new dependencies.

### 18.6 Production follow-ups

- Persist `wordCount` on the article record once the backend lands;
  skip recomputation per render.
- Consider a `dateOfPublish < 7 days` rule to switch the meta from
  relative time to absolute date for archive pages.
- Add an `event:start` overlay timer for LIVE articles tied to a
  live event window (e.g. election results, sports finals).


## 19. Project Layout (post `src/` migration)

Source code is grouped under `/app/src/` and tooling/config stays at
root, per modern Next.js convention. Emergent-managed files
(`memory/`, `test_result.md`) remain at root because the platform's
testing-agent protocol reads them from those fixed paths.

```
/app
├── .next/                        # build output (auto)
├── node_modules/                 # deps (auto)
├── public/                       # static assets (Next convention — root)
│   └── images/
│       └── tpr-logo.svg
├── src/
│   ├── app/                      # Next.js App Router pages, layouts, route handlers
│   ├── components/
│   │   ├── site/                 # public UI
│   │   ├── admin/                # admin UI
│   │   └── ui/                   # shadcn primitives
│   ├── hooks/                    # custom React hooks
│   ├── lib/
│   │   ├── repositories/         # seed*.js + mock*Repository.js
│   │   ├── services/             # thin orchestrators over repos
│   │   └── (seo.js, jsonld.js, categoryIntros.js, …)
│   └── middleware.js
├── tests/                        # backend test scripts (room for future)
├── docs/                         # PRD, DESIGN, api-contract, …
├── memory/                       # Emergent system: test_credentials.md
├── test_result.md                # Emergent testing-agent protocol
├── next.config.js                # tool config (root)
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── components.json               # shadcn config
└── jsconfig.json                 # @/ alias → ./src/*
```

### 19.1 Path alias

`jsconfig.json` maps `@/*` → `./src/*` (plus explicit
`@/components/*`, `@/lib/*`, `@/hooks/*`, `@/app/*` entries for
clarity). All existing imports of the form `@/lib/seo`,
`@/components/site/ArticleCard`, etc., resolve unchanged.

### 19.2 What did NOT move

- `public/` (Next convention requires root-level `public/`)
- `next.config.js`, `tailwind.config.js`, `postcss.config.js`,
  `package.json`, `components.json` (tools expect them at root)
- `docs/` (root-level meta — not source code)
- `memory/`, `test_result.md` (Emergent platform paths)

### 19.3 Verification (lean mode — no sub-agent)

All 11 critical routes returned correct HTTP status post-move (200 / 307 / 404 where expected).
SSR sanity checks confirmed `<article>` body, `<h1>`, `NewsArticle` +
`BreadcrumbList` + `NewsMediaOrganization` JSON-LD, hreflang ne/en/x-default,
OG width/height, TPR logo asset, sticky TOC element, and the
`data-live="true"` attribute on the breaking-article card (`/ne/national`).
Lint clean. Browser screenshots confirm zero visual regression.
