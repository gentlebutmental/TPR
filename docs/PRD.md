# The Political Review (TPR News) — Foundation PRD

> Living document. Last updated after Slice 0 (Bilingual + SEO + Facebook-first foundation) and the Editor's Desk refactor.

---

## 1. Product Definition

The Political Review (TPR News) is a **mobile-first, bilingual (Nepali / English) Nepali news publishing system** for a Facebook-first media / influencer brand.

It is not a generic blog. It is not a SaaS dashboard. It is a serious, premium, dark-editorial political publication built on the assumption that most of its audience comes in from Facebook on mobile, and that long-term value is captured on the publication's own website.

**Editor / creator:** Ramesh K. Bista — framed as the public, accountable editor and founder of the publication.

---

## 2. MVP Product Loop

```
Admin creates a bilingual article
        │
        ▼
Article appears on the public website (NE + EN routes)
        │
        ▼
SEO + Open Graph metadata are generated per language
        │
        ▼
Editor prepares Nepali + English Facebook captions
        │
        ▼
Article is shared manually on Facebook (no API yet)
        │
        ▼
Facebook audience clicks through to the owned website
        │
        ▼
Sponsor / banner placements layered on later (out of scope for Slice 0)
```

The system is intentionally Facebook-first today and **YouTube-second**. A "Video Library — Facebook now, YouTube support later" placeholder is already in the footer.

---

## 3. Slice 0 Architecture Decisions

### 3.1 Real language-aware routes (not a JS toggle)

- Every public route lives under `/[lang]/...`.
- Default language is **Nepali** (`ne`). The root path `/` server-redirects to `/ne`.
- A client-only language toggle that rewrites text on the same URL was explicitly rejected. Search engines must see two distinct, crawlable URLs per piece of content.

### 3.2 Bilingual article translation model

```js
article = {
  id, category, status, isFeatured, isBreaking,
  publishedAt, updatedAt, author, heroImage, tags,
  translations: {
    ne: { title, slug, excerpt, body, imageAlt,
          seoTitle, seoDescription,
          facebookCaption, facebookHook, facebookHashtags,
          publishStatus },        // 'published' | 'draft' | 'missing'
    en: { ...same shape, or publishStatus: 'missing' }
  }
}
```

- Slugs differ across languages.
- SEO and Facebook fields are per language (translations, not direct copies).
- An article may be NE-published and EN-missing (or vice versa). Missing translations are **not** surfaced as alternates and are excluded from the sitemap.

Sample article `cricket-team-t20-tayari` demonstrates the NE-published / EN-missing case in production.

### 3.3 Bilingual category model

- Three MVP categories: **National / राष्ट्रिय**, **International / अन्तर्राष्ट्रिय**, **Sports / खेलकुद**.
- Category slug is shared; `labels`, `seoTitle`, and `seoDescription` are per language.

### 3.4 Language-specific SEO metadata

- Every public page implements `generateMetadata({ params })`.
- Helpers in `lib/seo.js`:
  - `getLocalizedMetadata({ lang, pageTitle, pageDescription, subPath, ogImage, type })`
  - `getCategoryMetadata(categorySlug, lang)`
  - `getArticleMetadata(article, lang)` — emits `article:published_time`, `article:modified_time`, `article:section`, `article:tag`, `og:image`, alt text, and Twitter Card mirror.
  - `getAlternateLanguageLinks(lang, subPath)` and `getArticleAlternates(article, lang)`.

### 3.5 hreflang strategy

- Static pages always emit `ne`, `en`, and `x-default → /ne` alternates.
- Article pages only emit the cross-language alternate when the other-language translation exists and is `published`. Missing translations never produce a fake alternate URL.

### 3.6 Sitemap and robots

- Native Next.js `app/sitemap.js` generates URLs for both languages. It only emits article URLs whose translation is published in that language.
- `app/robots.js` allows everything except `/admin`, `/admin/*`, and `/api`. Sitemap URL is included.

### 3.7 Devanagari typography

- `Noto Serif Devanagari` is loaded via `next/font/google`.
- Global CSS uses `:lang(ne)` selectors to apply the Devanagari font, line-height ≥ 1.85, and a minimum body size of 15px.
- The English wordmark (`The Political Review`) is wrapped with `lang="en"` and forced onto Playfair Display via `.font-logo`, even on `/ne`.
- UI eyebrows / nav labels remain in Inter for visual consistency.

### 3.8 Facebook-first content fields

Each translation carries:
- `facebookCaption` (full caption text)
- `facebookHook` (lead/hook line)
- `facebookHashtags` (string array)

Facebook captions are surfaced both on the article page (in a blue-bordered card for manual copy/paste) and inside the bilingual article editor.

### 3.9 Admin bilingual publishing foundation

- `/admin` is a single visual prototype with sidebar tabs (Dashboard, Articles, Article Editor, Featured, Homepage Curation, Facebook Performance, Breaking Banner, Site Settings).
- Articles table shows NE / EN status badges (Published / Draft / Missing) per article.
- Article Editor exposes article-level fields (category, hero image, author, tags, featured, breaking, published date) plus a NE / EN tab switcher with all language-specific fields under each tab, including a dedicated Facebook block.
- `/admin/articles` and `/admin/settings` exist as placeholder routes that redirect to the matching tab on `/admin`.
- No persistence yet — Slice 1 will introduce real save logic.

---

## 4. MVP Navigation Decision

**Primary navigation must remain simplified to five items:**

| Order | English      | Nepali           | Path                |
|-------|--------------|------------------|---------------------|
| 1     | Home         | गृहपृष्ठ          | `/[lang]`           |
| 2     | National     | राष्ट्रिय         | `/[lang]/national`  |
| 3     | International| अन्तर्राष्ट्रिय   | `/[lang]/international` |
| 4     | Sports       | खेलकुद           | `/[lang]/sports`    |
| 5     | Contact Us   | सम्पर्क          | `/[lang]/contact`   |

A generic **About** page is intentionally **not** in primary navigation. The publication is editor-led and trust is built on the **Editor's Desk** page (see §5).

---

## 5. Editor's Desk Decision

The original "Influencer / About" concept was reframed:

- The route is **`/[lang]/editors-desk`**.
- The page is titled **Editor's Desk** / **सम्पादकीय डेस्क**.
- The framing is **editor / creator / public newsroom voice**, not generic influencer vanity branding and not a corporate About.
- Content sections: editor profile + lead pull-quote, editorial mission, coverage focus, Facebook community role, why TPR News exists, editorial standards, and a Contact / Follow CTA.
- It is **linked from the footer** under the "Publication" column and from a small homepage section ("From the Editor's Desk"). It is **not** in primary navigation.
- Old `/[lang]/about` route has been removed entirely (file deleted) so there is no duplicate-content trap.

---

## 6. Testing Results — Slice 0 Verification

Run on the deployed prototype (`https://influence-hub-93.preview.emergentagent.com`).

### Group C — SEO / hreflang

| ID | Test | Result | Notes / Evidence |
|----|------|--------|------------------|
| C1 | Home metadata NE | **Pass** | `<title>` in Nepali; `<meta name="description">` in Nepali; `og:locale=ne_NP`. |
| C2 | Home metadata EN | **Pass** | English title and description; `og:locale=en_US`. |
| C3 | Category metadata NE + EN | **Pass** | `/ne/national` and `/en/national` each have unique localized title + description. |
| C4 | Article metadata | **Pass** | `og:image`, `article:published_time`, `article:modified_time`, `article:section`, `article:tag`, `article:author` all rendered server-side. |
| C5 | Hreflang NE page | **Pass** | `/ne/national` emits ne / en / x-default; x-default points to `/ne/national`. |
| C6 | Hreflang article with translation | **Pass** | EN article links to the *correct Nepali slug* (`nijamati-sewa-sudhar-samayatalika`), not a copy of the English slug. |
| C7 | Hreflang missing translation | **Pass** | `/ne/articles/cricket-team-t20-tayari` emits only the `ne` alternate (EN translation is `missing`, no fake link). |
| C8 | Canonical points to current URL | **Pass** | `/en` → `…/en`, `/en/national` → `…/en/national`, `/en/articles/...` → `…/en/articles/...`. Never always `/ne`. |

### Group D — Sitemap and robots

| ID | Test | Result | Notes |
|----|------|--------|-------|
| D1 | Sitemap loads | **Pass** | Valid `<urlset>` XML, `Content-Type: application/xml`. |
| D2 | Bilingual coverage | **Pass** | Includes `/ne`, `/en`, all categories per language, both contact pages, and **both `/ne/editors-desk` and `/en/editors-desk`**. |
| D3 | Excludes missing translation | **Pass** | The cricket article appears only as the NE URL, exactly once. |
| D4 | Translated article slugs | **Pass** | `/en/articles/public-service-reform-timeline` and `/ne/articles/nijamati-sewa-sudhar-samayatalika` are both listed with their correct localized slugs. |
| D5 | robots.txt | **Pass** | `Disallow: /admin`, `Disallow: /admin/*`, `Disallow: /api`. Sitemap URL included. |

### Group E — HTML language and accessibility

| ID | Test | Result | Notes |
|----|------|--------|-------|
| E1 | Server-rendered `<html lang="ne">` on `/ne` | **Pass** | Verified in raw HTML response. |
| E2 | Server-rendered `<html lang="en">` on `/en` | **Pass** *(after fix)* | Originally Needs Review (root layout was static `lang="ne"`). **Fixed** by introducing `middleware.js` that exposes `x-pathname` and a `headers()` read in the root layout. Now `/en/*` returns `<html lang="en">` server-side. |
| E3 | English wordmark `lang="en"` on Nepali pages | **Pass** | Mobile and desktop wordmark wrappers both render `<span lang="en" class="font-logo">The Political Review</span>`. |
| E4 | Admin Nepali fields use `lang="ne"` | **Pass** | Bilingual editor wraps the active translation block with `lang={activeLang}`; breaking-banner and read-only Nepali settings rows carry `lang="ne"`. |
| E5 | Keyboard navigation + visible focus | **Needs Review (manual)** | All inputs and the language switcher use the `.focus-gold` utility (gold outline, 2px, offset 2px). Tab order follows DOM order which is logical. Recommend a manual screen-reader pass before public launch. Logged as production follow-up. |

### Group F — Mobile UX (390 × 844 viewport, real Playwright)

| ID | Test | Result | Notes |
|----|------|--------|-------|
| F1 | No horizontal overflow on `/ne` | **Pass** | `scrollWidth - clientWidth = 0`. |
| F2 | Hamburger drawer | **Pass** | Hamburger button found; drawer opens with ≥ 5 nav links and the language switcher. |
| F3 | Mobile language switch | **Pass** | Tapping `English` from `/ne` navigates to `/en`. |
| F4 | Nepali article readability | **Pass** | Body `<p>` font-family is `Noto_Serif_Devanagari`, font-size 16px, line-height 30.4px (≈ 1.9). |
| F5 | Admin on mobile | **Pass** | 5px scrollWidth diff is the vertical scrollbar artifact. Sidebar tabs converted to a horizontal swipeable strip; cards and stats stack cleanly. Confirmed via screenshot. |

### Group G — Admin foundation

| ID | Test | Result | Notes |
|----|------|--------|-------|
| G1 | `/admin` loads | **Pass** | HTTP 200. |
| G2 | NE / EN status badges | **Pass** | Article rows render `Published` / `Draft` / `Missing` badges (e.g. cricket article shows EN = Missing). |
| G3 | NE + EN tabs in editor | **Pass** | Editor uses a tab switcher with labels `नेपाली / NE` and `English / EN` and a per-tab `LangBadge`. |
| G4 | Article-level fields | **Pass** | Category, Author, Hero image path, Published at, Tags, Featured + Breaking checkboxes all present. |
| G5 | Language-specific fields | **Pass** | Title, Slug, Excerpt, Body, Image alt text, SEO title, SEO description, Facebook caption, Facebook hook line, Hashtags, Publish status — all rendered per language tab. |
| G6 | Site Settings | **Pass** | `/admin?tab=settings` shows Site name, Tagline (NE), Tagline (EN), WhatsApp, Email, Facebook, Instagram, YouTube, Default OG image, Default SEO (NE / EN). `/admin/settings` redirects here. |

---

## 7. Production Follow-ups

| Item | Severity | Reason | Recommended owner |
|------|----------|--------|-------------------|
| Manual keyboard / screen-reader audit | Medium | E5 was verified by inspecting CSS focus styles only. A11y reviewer should run NVDA / VoiceOver on header, drawer, language switcher, articles, and forms before public launch. | QA |
| Persist admin edits | Medium | Admin is a visual prototype — the article editor, breaking banner, featured selector and settings do not save. Slice 1 should introduce JSON-file or DB persistence. | Engineering, Slice 1 |
| Real Facebook posting / share-tracking | Low for now | Out of scope per brief. When ready, integrate Meta Graph API and tracker for manual post URLs on each translation. | Engineering, later slice |
| Devanagari date formatting | Low | `toLocaleDateString('ne-NP')` works but Node's ICU may render Latin digits in some environments — verify on the production runtime. | QA |
| Consolidate `text-zinc-100` legacy class on body | Low | `app/layout.js` body still uses `text-zinc-100`. Functionally fine; tidy it to `text-[#F3F4F6]` token alignment in a polish pass. | Engineering |
| Search bar in header is a stub | Low | Not part of Slice 0 scope. Wire to real search in a later slice. | Engineering |

---

## 8. File Map (after Slice 0)

```
/app/lib/
  siteConfig.js           # site, LANGUAGES, NAV, TOP_BAR, FOOTER_COLS, SWITCHABLE_STATIC_PATHS
  categories.js           # 3 bilingual categories + helpers
  articles.js             # translations.{ne,en} model + 3 sample articles
  seo.js                  # all metadata helpers (canonical, hreflang, OG, articles)

/app/middleware.js        # Forwards x-pathname so root layout can pick html lang server-side

/app/app/
  layout.js               # Root: reads x-pathname → <html lang="...">; loads Inter / Playfair / Noto Serif Devanagari
  globals.css             # Kathmandu Midnight tokens + :lang(ne) typography rules
  page.js                 # Redirects / → /ne
  sitemap.js              # Native Next sitemap, only published translations
  robots.js               # Disallows admin / api
  [lang]/
    layout.js             # Validates lang, mounts Header + Footer
    page.js               # Home (incl. "From the Editor's Desk" homepage section)
    [category]/page.js    # National / International / Sports
    articles/[slug]/page.js
    contact/page.js
    editors-desk/page.js  # Replaces former /about
  admin/
    page.js               # Dashboard, Articles, Bilingual Editor, Settings, etc.
    articles/page.js      # → redirects to /admin?tab=articles
    settings/page.js      # → redirects to /admin?tab=settings

/app/components/site/
  Header.js               # Bilingual nav, language switcher, hamburger drawer
  Footer.js               # Bilingual columns + Editor's Desk link
  ArticleCard.js          # Reads article.translations[lang]
  LangSync.js             # Client-side <html lang> sync (a11y, secondary to middleware)

/app/public/
  tpr-logo.svg            # Official TPR News brand mark (transparent SVG)
  images/                 # All article hero images stored locally
```

---

## 9. Out of Scope for Slice 0

Explicitly **not** built in this slice (each will be a future slice):

- Real article CRUD with persistence
- Homepage curation drag-and-drop saves
- Real-time breaking news system
- Marketing / sponsor banner system
- Live video integration
- Facebook Graph API / scheduled posting
- Government promises tracker
- Social-comment reports
- n8n workflow / RAG / automation

These are intentionally deferred. Slice 0's job was foundation — and that foundation is now in place.

---

## 10. Backend Integration Plan (added before Slice 1)

> Companion docs:
> - **[/docs/backend-implementation-guide.md](./backend-implementation-guide.md)** — full architecture, schema, validation, indexes, media plan, auth plan, developer checklist.
> - **[/docs/api-contract.md](./api-contract.md)** — endpoint-by-endpoint request/response shapes.

### 10.1 Summary

The current Next.js prototype reads from local mock data in `/lib/articles.js`, `/lib/categories.js`, and `/lib/siteConfig.js`. The production backend will be a **FastAPI + MongoDB** service deployed on **AWS**. Media will live in **S3 + CloudFront** (or Cloudinary). Admin auth (JWT / session, role-based) ships with the backend, not before.

The frontend will adopt a **repository / service-layer pattern** so the swap from mock data to real APIs is a one-line change in `/lib/repositories/articlesRepository.js`. The admin UI does not need to be rewritten.

```
UI components
  └─▶ lib/services/articleService.js       (business rules, validation mirror)
        └─▶ lib/repositories/articlesRepository.js   (interface)
              ├─▶ mockArticlesRepository.js          ← today
              └─▶ apiArticlesRepository.js           ← Slice 1+ (calls FastAPI)
```

Matching adapters exist for `categories` and `siteSettings`.

### 10.2 Article publish visibility rules (normative)

The most important rule of the system. Every public read path enforces:

```
isVisible(article, lang)  ⇔  article.status == "published"
                            AND  article.translations[lang].publishStatus == "published"
```

Consequences:

- `/[lang]/articles/<slug>` returns 404 if the requested language is not published, even if the other language is.
- Category lists exclude articles whose requested-language translation is not published.
- The sitemap lists each article URL **only for the language where it is actually published**.
- `<link rel="alternate" hreflang="...">` is emitted **only** when the alternate language version is published. No fake alternates ever.
- Article-level `status != "published"` (draft / archived) overrides everything — no public visibility regardless of per-language status.

### 10.3 Backend stack decisions

| Concern | Decision |
|---|---|
| API framework | **FastAPI** (Python, Pydantic v2, async via Motor) |
| Primary database | **MongoDB** (Atlas in production; per-language unique sparse indexes on slugs) |
| Media storage | **AWS S3 + CloudFront** *or* **Cloudinary** (decision pending; both documented) |
| Hosting | **AWS** (compute, DB Atlas peered, CDN) |
| Admin auth | JWT or secure session, **role-based**: `admin` / `editor` / `contributor` |
| Public APIs | Unauthenticated, CDN-friendly, read-only |

### 10.4 Recommended MongoDB collections

| Collection | Slice | Purpose |
|---|---|---|
| `articles` | First backend slice | Bilingual articles (full schema in backend guide §4.1). |
| `categories` | First backend slice | Slug + bilingual labels + bilingual SEO. |
| `site_settings` | First backend slice | Single document; site name, taglines, contact, social, default SEO. |
| `homepage_config` | Later | Hero, section order, enabled modules. |
| `breaking_news` | Later | Active strip items per language. |
| `marketing_banners` | Later | Sponsor placements, schedules, per-language creative. |
| `facebook_items` | Later | Curated FB posts/videos for home; later API-synced. |
| `audit_logs` | Later | Append-only admin change history. |
| `media_assets` | Later | Metadata for uploaded images. |

### 10.5 SEO / AEO impact

- **Public pages must remain SEO/AEO-safe.** Article detail responses include an `alternates` block so the frontend can decide hreflang correctly without a second round-trip.
- **Sitemap** is generated from the public API (or direct DB read) and must include only published language versions. The frontend's `app/sitemap.js` already enforces this against the mock data.
- **Metadata** (title, description, OG image, alt, published/modified time, section, tag) all come straight from API fields — no derivation on the client.
- **Admin pages do not need SEO.** `/admin` is `noindex`, `robots.txt` disallows `/admin*` and `/api`, and admin layouts add `<meta name="robots" content="noindex,nofollow">`.

### 10.6 Frontend impact when the backend is connected

| Area | Change |
|---|---|
| `/lib/repositories/articlesRepository.js` | Re-export `apiArticlesRepository` instead of `mockArticlesRepository`. |
| Public article pages | Switch from `getArticleBySlug` over local data to `articleService.getPublicArticleBySlug(lang, slug)`. |
| Admin forms | Wire `onSubmit` handlers to `articleService.create / update / publishLanguage / unpublishLanguage / archive`. |
| `app/sitemap.js` | Source from `articleService.listArticlesForSitemap()` (or `GET /api/public/sitemap-data`). |
| Metadata generators (`lib/seo.js`) | Already shaped to consume API responses; no contract change. |
| Category pages | Use `articleService.getPublicArticlesByCategory(lang, category)`. |
| Home page | Composes `articleService.getPublicArticles(lang, { featured: true })` plus future `homepageConfigService`. |

### 10.7 Acceptance for the backend slice

A backend implementation is acceptance-complete when:

1. The article schema and validation match the backend implementation guide §4–§5 exactly.
2. All endpoints in `api-contract.md` §2–§5 return the documented shapes, including the `alternates` block.
3. Slug uniqueness is enforced per language with 409 responses.
4. Public endpoints filter strictly on `status == "published"` AND `translations[lang].publishStatus == "published"`.
5. The frontend's existing `mockArticlesRepository` can be swapped to `apiArticlesRepository` with no admin UI rewrite and no public page rewrite.
6. Test fixtures cover the NE-published / EN-missing case (the cricket article from Slice 0 sample data).

### 10.8 Explicit non-goals of the documentation task

This documentation task **does not**:

- Build the FastAPI backend.
- Create MongoDB collections.
- Add authentication.
- Replace any current mock or local data on the frontend.
- Change any current page or component behavior.

It produces only `/docs/backend-implementation-guide.md`, `/docs/api-contract.md`, and this PRD update.


## 11. Admin UX Principle (Slice 1 — June 2025)

The admin Article Editor must read like an **editorial workflow**, not a database
form. Editors are journalists, not developers; the prototype is held to the same
standards as production.

### 11.1 Principle

> Editors should not interact with technical storage details.
> Dates, images, tags, and publishing controls must be editor-friendly.
> Technical values like ISO timestamps, image paths, and storage URLs may exist
> internally, but they must not be the primary admin interface.

### 11.2 Editorial workflow ordering

The article editor presents steps in this order, each as a labelled card:

1. **Story setup** — category, author, publish date & time, tags, featured /
   breaking toggles.
2. **Hero image** — visual media library + preview + per-language alt text.
3. **Nepali content** — headline, slug, summary, body, SEO, Facebook fields,
   per-language status.
4. **English content** — same shape as Nepali, in its own tab.
5. **Preview & publish** — sticky action bar with Save Draft, Preview NE,
   Preview EN, Publish NE / Unpublish NE, Publish EN / Unpublish EN, Delete.

### 11.3 Specific control decisions

- **Publish date & time** uses date and time pickers, defaults to the current
  Nepal Time, exposes a *Publish now* shortcut, and shows the Nepal Time label.
  Storage stays as ISO 8601 with the `+05:45` offset. Editors never type ISO
  strings.
- **Hero image** is selected from a curated visual media library (sourced from
  `/public/images` for the prototype). The picker shows a live preview and
  per-language alt text fields. A disabled *Upload image* button is shown with a
  *“Coming in production”* badge. The raw URL field is hidden behind an
  *Advanced: use image URL* disclosure.
- **Tags** use a chip input. Type and press Enter or comma to add; click ✕ to
  remove. Stored internally as `string[]`.
- **Facebook fields** (hook, caption, hashtags) include a *Copy caption* button
  and, when published, a *Copy article URL* button. Hashtags use the chip
  input.
- **Validation** messages are written as full editorial sentences, e.g.
  *“Headline is required to publish.”*

### 11.4 Image-handling decision

| Stage      | Source                                                                              |
| ---------- | ----------------------------------------------------------------------------------- |
| Prototype  | Curated media library from `/public/images`; UI for upload is a placeholder badge. |
| Production | FastAPI backend issues signed upload URLs to S3/CloudFront (or Cloudinary).         |

The frontend contract is unchanged either way: the editor selects an image and
the form stores a URL/path. The `articleService` and `articlesRepository` do
not own media; only the URL is referenced.

### 11.5 Out of scope (for Slice 1)

- Real image uploads.
- WYSIWYG body editor (still a textarea with paragraph-on-blank-line semantics).
- Rich-media embeds (galleries, video, Twitter/X cards).
- Per-author profile management.

These ship in later slices and are tracked in the backlog.




## 12. Slice 2 — Homepage Curation + Featured Story Control

### 12.1 Goal

Editors must be able to control what appears on the public homepage —
featured hero, supporting stories, sections, and per-section counts — without
touching code, while the **per-language visibility rule from Slice 1 stays
sacred**.

### 12.2 Curation model

A single shared `homepage_config` document drives both `/ne` and `/en`:

```ts
{
  featuredArticleId: string,
  secondaryFeaturedArticleIds: string[],
  sectionOrder: string[],
  enabledSections: { [sectionKey: string]: boolean },
  categorySectionLimits: { latestNews: number, national: number, international: number, sports: number, secondaryStories: number },
  showEditorDeskSection: boolean,
  showFacebookSectionPlaceholder: boolean,
  updatedAt: ISO8601,
}
```

Section keys (MVP): `featuredHero`, `secondaryStories`, `latestNews`,
`national`, `international`, `sports`, `editorsDesk`, `facebookPlaceholder`.

### 12.3 Admin workflow (`/admin/homepage`)

The admin page mirrors the editorial workflow of the article editor:

1. **Main story** — searchable picker, NE/EN status chips, warning banner if
   the chosen story is not published in one or both languages.
2. **Secondary stories** — multi-select with up/down reorder and remove,
   display-count slider (1–6), per-row "Hidden in NE/EN" warnings.
3. **Homepage sections** — toggle each section on/off, reorder via up/down,
   per-section "Show N" limits for `latestNews`, `national`, `international`,
   `sports`.
4. **Live preview rail** — sticky panel rendering both `/ne` and `/en`
   resolved sections **as you edit**, including per-section item counts and
   titles. Users see the language-specific outcome before they save.
5. **Save curation** persists to localStorage; **Reset to default** clears
   the overlay and returns to the seed configuration.

UX principles: editors never see raw JSON; helper text uses editorial
language; no unsafe destructive actions without a confirm dialog.

### 12.4 Per-language visibility (must not regress)

Resolution order at render time, separately for each language:

1. **Featured hero**
   - configured `featuredArticleId`, **only** if published in `lang`
   - else: most recent featured-flagged article published in `lang`
   - else: most recent published article in `lang`
2. **Secondary stories**
   - configured ids in order, only if published in `lang`
   - missing slots auto-filled from the latest published list (excluding hero
     and any already-included secondaries)
3. **Category sections** (`latestNews`, `national`, `international`, `sports`)
   - latest published articles in `lang`, optional category filter,
     respecting the per-section limit, excluding everything already used
   - if the language has nothing published in that category the section
     simply renders nothing (no empty heading)

If `featuredArticleId` is set but the chosen story is unpublished in a given
language, **the public homepage in that language shows the next-best
fallback**, never the unpublished article. The admin warns about this in the
"Currently featured" panel and on every secondary row.

### 12.5 Prototype persistence (Slice 2)

- LocalStorage key: `tpr_homepage_overlay_v1`.
- Server-side rendering still returns the **seed** snapshot — admin overlays
  hydrate on the client. SSR therefore remains SEO-safe; the canonical
  homepage that crawlers receive is always derived from the seed
  configuration.
- All access is encapsulated in `/lib/services/homepageService.js`. The
  repository layer (`mockHomepageRepository`) is the only place the storage
  format is touched, so it can be swapped for a HTTP client against the
  FastAPI backend without changing any UI code.

### 12.6 SEO / AEO behaviour

- `/ne` and `/en` keep their language-specific metadata (Slice 0) — homepage
  curation only changes which articles render inside the page; metadata is
  unchanged.
- `hreflang`, canonical and sitemap continue to operate at the article level
  via the article service (Slice 1). Curation does not add or remove URLs.
- `robots.txt` continues to disallow `/admin` and `/api`; admin layout sets
  `noindex,nofollow`. `/admin/homepage` is therefore not crawlable, not in
  the sitemap, and emits no SEO signal.

### 12.7 Featured (article metadata) vs. Homepage Curation (placement)

Slice 1 introduced an article-level **Featured** toggle. Slice 2 introduced
**Homepage Curation** as the source of truth for what shows on the
homepage. The two are deliberately separate — and the admin UX must make
that distinction obvious so editors don't get surprises.

| Concept                  | What it means                                                                                                                       | Where it lives                                                            |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Featured (metadata)**  | "This story is editorially important / recommended for the homepage hero." It is metadata on the article only.                     | `article.isFeatured` (boolean) — set in `/admin/articles/[id]/edit`.      |
| **Homepage Curation**    | The actual placement decision: which story is the hero, which are the secondaries, which sections render and in what order.        | `homepage_config` document — set in `/admin/homepage`.                    |

#### 12.7.1 The rule

1. Marking an article **Featured** does *not* automatically place it on the
   homepage. The article gets a star marker; that's it.
2. To put a story on the public homepage, the editor opens
   `/admin/homepage`, picks it as **Main story** (or Secondary), and clicks
   **Save curation**.
3. **Fallback**: when no homepage-curation overlay exists yet (i.e., only
   the seed config or no `featuredArticleId`), the resolver falls back to
   *“latest published article that is also marked Featured”*, then to
   *“latest published article”*. This keeps the homepage sensible during
   first-time setup and demos.
4. Once a homepage-curation config is saved, that config is the source of
   truth — the Featured flag's only remaining job is to help editors find
   recommended stories quickly inside the curation picker.

#### 12.7.2 Why this separation

- A newsroom may flag many stories as Featured during the day for
  internal/editorial signalling without wanting any of them to take over
  the homepage hero.
- The homepage hero is a single, deliberate placement decision — not a
  consequence of toggling metadata on an unrelated screen.
- It makes per-language fallbacks predictable: the hero comes from
  curation, then falls through deterministic rules — never from a stray
  Featured flag set by a different desk.

#### 12.7.3 Required UX cues

- Article editor (Slice 1, `/admin/articles/[id]/edit`):
  - Featured toggle hint reads:
    *"Editorial flag — “this story is recommended for the homepage hero.”
    It does NOT automatically place the story on the homepage."*
  - A clearly-visible info strip beneath the toggles links to
    `/admin/homepage` with a **Curate homepage** button.
- Homepage curation page (`/admin/homepage`):
  - Both the Main-story and Secondary pickers expose a
    **Featured only** filter chip so editors can quickly find the stories
    that have been editorially recommended.
  - Featured stories are visually marked with a star icon in the picker
    list.

### 12.8 Out of scope for Slice 2

Marketing banners, breaking-news carousel controls, live video, government
promises tracker, n8n, RAG, real Facebook API, real backend, MongoDB, real
auth. These remain in the roadmap.

### 12.9 Future production (Slice 3+)

A `homepage_config` collection in MongoDB. The admin will PUT the document;
the public site will GET the published copy. The frontend façade remains the
same (`homepageService` / `homepageRepository`); only the underlying
implementation changes.


## 13. Slice 3 — Breaking News Management

### 13.1 Goal

Editors must be able to publish urgent updates near the top of the homepage
without disturbing the **homepage hero** that Slice 2 already governs.
Breaking news is a separate, multi-item, scheduled, bilingual surface.

### 13.2 Domain model

```ts
// breaking_news document
{
  id: string,
  label: 'Breaking' | 'Developing' | 'Live' | 'Update',
  priority: number,              // higher = appears first
  isActive: boolean,
  startsAt: ISO8601,             // required; defaults to "now"
  endsAt: ISO8601 | null,        // optional; open-ended if null
  linkedArticleId: string | null,
  externalUrl: string,           // optional fallback
  translations: {
    ne: { title, summary, linkLabel, publishStatus },
    en: { title, summary, linkLabel, publishStatus },
  },
  createdAt: ISO8601,
  updatedAt: ISO8601,
}
```

### 13.3 Visibility rule (sacred)

A breaking item appears on `/[lang]` if and only if **all** are true:

1. `isActive === true`
2. `now` is within `[startsAt, endsAt]` (`endsAt` optional)
3. `translations[lang].publishStatus === "published"`
4. `translations[lang].title` is non-empty

If `linkedArticleId` is set, the link target uses the article's
language-specific slug **only** when that translation is published; otherwise
it falls back to `externalUrl`. If neither is usable, the item still renders
as a non-clickable update — its content is still informative.

### 13.4 Public surface — `BreakingNewsStrip`

- Lives **between** the site header and the homepage hero.
- Mobile: horizontally scroll-snap cards (no horizontal page overflow).
- Desktop: a thin premium strip with a "Breaking news" group label and
  left/right scroll buttons when more than one item is present.
- `Live` items show a subtle pulse on the dot; `Breaking` shows the flame
  icon. Animation is restrained — no marquee or auto-scroll.
- Strip auto-refreshes every 60 s so time-windowed items expire even on
  long-lived tabs.
- When zero items qualify, the strip renders nothing at all (no empty
  heading, no whitespace).

### 13.5 Admin surface — `/admin/breaking-news`

Editorial workflow:

1. **List view** with filters (label, active state, NE status, EN status,
   free-text search). Inline "Active/Inactive" pill toggles state with one
   click. "Reset to seed" clears the localStorage overlay.
2. **Create / edit form** with the same step pattern as the article
   editor:
   - **Step 1 Setup**: Label, Priority, Active, Starts at, Ends at.
   - **Step 2 Link target**: optional linked article selector (with NE/EN
     status chips and "link will be hidden in NE/EN" warnings) plus an
     optional External URL. Article wins when published in that language;
     external URL is the fallback.
   - **Steps 3 & 4 Bilingual content**: title, summary, link label, status
     per language. Status select uses editor-friendly labels.
   - **Sticky bottom bar**: Save draft, Publish/Unpublish NE, Publish/Unpublish
     EN, Delete (confirm).
3. **Date pickers** reuse the `DateTimePicker` from Slice 1 (date+time
   inputs, *Publish now*, Nepal Time label). ISO-8601 with `+05:45`
   continues to be the canonical storage format.

### 13.6 Relationship with Homepage Curation (Slice 2)

- Breaking News and Homepage Curation are **independent**.
- The homepage hero is governed by `/admin/homepage` — Slice 2's source of
  truth — and is **not** affected by breaking items.
- A breaking item may *link to* the same article that is the hero; that's a
  presentational choice, not a placement override.
- If no breaking item is publicly visible, the strip disappears entirely;
  there is no fallback to the article-level `isBreaking` flag (Slice 1's
  flag now serves only as historical metadata + filter help inside the
  curation pickers).

### 13.7 Prototype persistence

- LocalStorage key: `tpr_breaking_news_overlay_v1`.
- Repository layer parallels articles and homepage exactly so the future
  FastAPI/Mongo adapter can swap in without UI changes.
- Production collection: `breaking_news` (see backend-implementation-guide
  §10 and api-contract §9).

### 13.8 SEO / AEO

- The strip is rendered as normal page content; no separate SEO route.
- Sitemap, hreflang, canonical, Open Graph, robots.txt — unchanged.
- Admin pages remain `noindex,nofollow` and excluded from the sitemap.

### 13.9 Out of scope for Slice 3

Real backend, MongoDB, real auth, marketing banners, live video, government
promises tracker, n8n, RAG, Facebook API. Carrying forward in the roadmap.



## 14. Slice 4 — SEO / AEO / Crawlability Hardening Pass

Implemented June 2025. Strictly frontend/public-surface hardening — no
FastAPI, no MongoDB, no auth changes, no backend work. This slice prepares
the prototype to be safely indexed by search engines and shared on
Facebook before any production backend is wired.

### 14.1 Localized metadata (`lib/seo.js`)

- `getLocalizedMetadata`, `getCategoryMetadata` and `getArticleMetadata`
  emit per-language `<title>`, `<meta name="description">`, canonical URL,
  Open Graph and Twitter card.
- Open Graph images carry `width=1200`, `height=630` and a localized
  `og:image:alt` (article alt text in the requested language; site-default
  for static pages).
- `og:locale` is set to `ne_NP` / `en_US`. `og:locale:alternate` is added
  ONLY when an alternate-language version actually exists.
- Twitter card is `summary_large_image`. When `site.twitterHandle` is set,
  `twitter:site` and `twitter:creator` are emitted.

### 14.2 Hreflang correctness (the visibility rule remains sacred)

- Static, mirrored pages (`/`, `/national`, `/international`, `/sports`,
  `/contact`, `/editors-desk`) emit `ne`, `en` and `x-default`
  alternates.
- Article pages emit `ne` always (self), and the alternate language ONLY
  when its translation has `publishStatus === "published"`. NE-only or
  EN-only articles do NOT emit a fake hreflang for the missing language.
- `x-default` for articles points at the DEFAULT_LANGUAGE (NE) variant
  when available, otherwise at the published language's URL.

### 14.3 Structured data (`lib/jsonld.js`)

JSON-LD builders only emit fields with concrete values — no fake or
placeholder data.

- **Organization** (`NewsMediaOrganization`) injected on every public
  page via `[lang]/layout.js`. Includes name, alternate Nepali name,
  URL, logo (using `site.defaultOgImage` until a dedicated logo asset
  ships — see §14.7), `sameAs` links, founder, email, address.
- **WebSite** also in `[lang]/layout.js`, language-scoped.
- **NewsArticle** rendered server-side on `/[lang]/articles/[slug]` ONLY
  for SEED articles whose translation is published. Includes
  `mainEntityOfPage`, `headline`, `description`, `inLanguage`,
  `articleSection`, `keywords`, `datePublished`, `dateModified`, image
  with caption, `author` and `publisher` reference. Admin-created /
  edited articles (which exist only in the editor's localStorage) are
  intentionally excluded from server-rendered structured data.
- **BreadcrumbList** injected on category and article pages.
- **CollectionPage** injected on category pages with up to 10
  `hasPart` `NewsArticle` items linking back to live URLs.

### 14.4 Sitemap & robots

- `app/sitemap.js` is **server-only** and reads exclusively from
  `SEED_ARTICLES`. LocalStorage admin overlays are NEVER reflected in
  the sitemap (the prototype's overlays live only in the editor's
  browser; the production sitemap will read from MongoDB once the
  FastAPI backend lands).
- Per-language, published-only article URLs are emitted; drafts and
  missing translations are excluded.
- Static pages carry sane `priority` and `changeFrequency` values.
  Featured published articles are bumped to `priority=0.9`.
- `robots.txt` disallows `/admin`, `/admin/`, `/admin/*`, `/api`,
  `/api/`, `/api/*`, and `*?preview=*`. Sitemap pointer is included.
- `/admin` pages send `noindex, nofollow` via the admin layout's
  metadata (defence in depth against accidental indexing).

### 14.5 AEO content & accessibility

- Each category page renders an editorial intro paragraph (NE + EN)
  above the grid. Copy lives in `lib/categoryIntros.js` and is short,
  natural and non-keyword-stuffed.
- Article excerpts continue to render prominently below the headline
  (existing behaviour, kept intact).
- All `<img>` elements use language-specific `alt` text from
  `translations[lang].imageAlt` with a fall-back to the headline.
- Skip-to-content link added to `[lang]/layout.js` for keyboard users.
- ARIA landmarks: `<main id="main-content">`, `<nav aria-label>` on
  category quick-filter, `<header>` on category intro block. The
  `Header` component already has `aria-label` on its primary nav.
- `<html lang>` is correct: root layout uses `headers().get("x-pathname")`
  to set the right language; the `LangSync` client component then
  syncs it on hydration if needed.

### 14.6 Behaviour preserved

- The per-language visibility rule remains sacred — only translations
  with `publishStatus === "published"` appear publicly, in
  hreflang, in the sitemap, or in JSON-LD.
- Slices 0–3 (bilingual routing, article workflow, homepage curation,
  breaking news) are unchanged.
- No URLs were renamed; no public route was removed.

### 14.7 Production follow-ups

- Replace `site.defaultOgImage` (currently `/images/hero.jpg`) with a
  dedicated 1200×630 publisher logo for `Organization` / `NewsArticle`
  schema once the brand team supplies one.
- Wire a Twitter / X handle into `site.twitterHandle` so
  `twitter:site` and `twitter:creator` populate.
- Once the FastAPI/Mongo backend ships, switch `app/sitemap.js` from
  `SEED_ARTICLES` to a service call that reads the live database and
  honours the same per-language visibility rule.
- Generate per-language RSS / Atom feeds from the same data source.

### 14.8 Out of scope for Slice 4

FastAPI, MongoDB, auth, search wiring, marketing banners, live video,
government promises tracker, real Facebook auto-posting. Tracked in
the roadmap.


## 15. Brand Logo Update (June 2025)

The official TPR News brand mark was replaced with a new asset.

### 15.1 Asset

- **Path**: `/public/images/tpr-logo.svg` (also `/app/icon.svg` as the
  browser favicon).
- **Format**: transparent SVG (533×617). The full-canvas dark-navy
  background rectangles that shipped with the source file were stripped
  so the mark blends with any page colour.
- **Alt text**: `TPR News logo` (en) / `TPR News लोगो` (ne) — wired
  through `site.logo.altByLang` in `lib/siteConfig.js`.

### 15.2 Centralisation

- Single source of truth: `site.logo` in `lib/siteConfig.js`
  (`src`, `width`, `height`, `altByLang`).
- Reusable component: `components/site/Logo.js` with variants
  `header`, `headerMobile`, `footer`, `admin`, `compact`, `iconOnly`.
- Image paths are NEVER hardcoded in components.

### 15.3 Wordmark decision

The bold-white "TPR" wordmark that originally sat under the mark was
removed. The mark is rendered alone, slightly enlarged. The
"The Political Review" wordmark continues to render as a separate
sibling element in the publication header and the footer brand block;
the two are visually associated by proximity, not stacked.

### 15.4 Replaced surfaces

- Public desktop header (`components/site/Header.js`)
- Public mobile top bar + Sheet menu header (`components/site/Header.js`)
- Public footer brand block (`components/site/Footer.js`)
- Admin gate (lock screen) (`components/admin/AdminGate.js`)
- Admin dashboard top bar (`app/admin/page.js`)
- Browser favicon (`app/icon.svg` replaces `app/icon.png`)
- JSON-LD `Organization.logo` (`lib/jsonld.js`) now points at the new
  SVG (was previously falling back to `defaultOgImage`).

### 15.5 Deprecations

- `/public/logo.png` (the previous mascot/logo) — **deleted**.
- `app/icon.png` (the previous favicon raster) — **deleted**;
  replaced by `app/icon.svg`.
- The `middleware.js` matcher no longer references `logo.png`.

### 15.6 Open Graph image

The default OG / Twitter card image (`site.defaultOgImage =
/images/hero.jpg`) is intentionally kept SEPARATE from the brand mark.
The logo is a square emblem and would not render well in 1200×630
social previews; the editorial hero image continues to be the correct
choice for OG previews until a dedicated 1200×630 OG card asset is
designed.

### 15.7 Production follow-ups (carried forward)

- Design a dedicated 1200×630 OG-friendly social card with the brand
  mark + wordmark for `og:image` defaults.
- Generate raster sizes (192/512 PNG, ICO) from the SVG for any
  legacy clients that don't render SVG favicons.


## 16. Slice 4 — P0 SSR Fix (Article detail pages)

A P0 regression was discovered during Slice 4 verification. Article detail
pages were returning 200 OK with the site shell (header, footer, JSON-LD)
but NO visible `<article>` / `<h1>` / body in the server-rendered HTML.
Crawlers and social-card scrapers saw zero article content. This is a
critical SEO/AEO failure for a news portal whose primary crawlable
surfaces are exactly these pages.

### 16.1 Root cause

`components/site/ArticleResolver.js` is a client component
(`'use client'`). It opened with:

```js
if (!hydrated) return null;
```

The article body therefore rendered as `null` during SSR; the visible
HTML only became populated AFTER client-side hydration set
`hydrated=true`. Search-engine crawlers (which do not execute JavaScript
in their primary indexing pass) saw no article content.

The pattern was originally introduced to avoid hydration mismatches
between the SSR seed snapshot and a client `localStorage`-overlaid
version of the same article. The cure was worse than the disease.

### 16.2 Fix

1. **New** `components/site/ArticleView.js` — pure, server-renderable
   (no hooks, no `'use client'`). Renders headline, category chip,
   author, published date, updated date, bilingual cross-language CTA,
   hero image with localized `alt`, excerpt, body paragraphs, tag
   chips, share row, Facebook caption preview, related articles.
2. `components/site/ArticleResolver.js` refactored — removed the
   `return null` bailout. Now always reads the live article (server
   seed ⊕ client overlay) and delegates rendering to `<ArticleView>`.
   Subscribes to overlay changes so admin edits hot-update.
3. `app/[lang]/articles/[slug]/page.js` is now a **SERVER component**
   with strict server-side decision tree:
    - Invalid language → `notFound()`.
    - Seed has slug + published in this lang → server-render
      `<ArticleView>` + `NewsArticle` + `BreadcrumbList` JSON-LD.
      **Crawlers see the body.**
    - Seed has slug but draft → real HTTP 404 (unless `?preview=1`,
      in which case the resolver renders for the editor).
    - Slug exists in the OTHER language's translations
      (e.g. `/en/<NE-only-slug>`) → real HTTP 404.
      The visibility rule remains sacred.
    - Slug unknown to the seed → fall back to `<ArticleResolver>`
      (admin-overlay articles in the editor's `localStorage`).
4. `searchParams.preview=1` is read on the server and threaded through
   to `<ArticleView>` for the preview banner.

### 16.3 Verification

All curl checks pass:

| Route | Expected | Got |
|---|---|---|
| `/ne/articles/nijamati-sewa-sudhar-samayatalika` | 200, body in HTML | 200, 2,341 chars visible body |
| `/en/articles/public-service-reform-timeline` | 200, body in HTML | 200, 1,890 chars visible body |
| `/en/articles/samvaidhanik-parishad-baithak-sarvocch-niyukti` | 404 (wrong lang) | 404 |
| `/ne/articles/samvaidhanik-parishad-baithak-sarvocch-niyukti` | 200 (NE-only) | 200 |
| `/ne/articles/totally-non-existent-slug` | 200 (defers to client resolver) | 200 |

Other invariants confirmed:

- `NewsArticle` + `BreadcrumbList` + `NewsMediaOrganization` + `WebSite`
  JSON-LD present on all article detail pages.
- Hreflang sacred rule: bilingual articles emit `ne`/`en`/`x-default`;
  NE-only articles emit only `ne`.
- Sitemap: 6 NE article URLs, 4 EN article URLs (unchanged), drafts
  excluded, no admin URLs.
- `/admin` still `<meta name="robots" content="noindex, nofollow">`.
- Tag chips render server-side
  (`#civil-service`, `#reform`, `#singha-durbar`, `#federalism`).
- Browser smoke tests (desktop NE + mobile EN): full article visible,
  no console errors.

### 16.4 Follow-ups

- Live overlay UX (low priority): admin-edited seed articles currently
  show the seed copy in the SSR HTML; the editor's localStorage edits
  hydrate over the top within milliseconds. This is correct for SEO
  but means there is a brief flash of the seed copy when the editor
  navigates to an article they have just edited. A future enhancement
  could read the overlay during the SSR step *only when* the request
  comes from an authenticated admin session (post-FastAPI/auth slice).
- Once the FastAPI/Mongo backend ships, both `ArticleView` and the
  resolver will read from the same backend; the seed/overlay split
  goes away.
