# Backend Implementation Guide — TPR News

> Audience: backend engineer joining the project to build the FastAPI + MongoDB backend that will replace the current mock/local data adapter on the frontend.
>
> **Important:** the real backend has *not* been built yet. The current Next.js prototype uses local sample data in `/lib/articles.js`, `/lib/categories.js`, `/lib/siteConfig.js`. This document is the contract for what the backend must deliver so the frontend can swap from "mock adapter" to "API adapter" without rewriting the admin UI.

---

## 1. Product Context (1-minute brief)

TPR News is a **mobile-first, bilingual (Nepali / English) Nepali news publishing system** for a Facebook-first media brand. The editor is a public political journalist with a multi-million-follower Facebook audience; the website exists to capture long-term, owned, SEO-friendly value from that distribution.

- Public pages are **SEO/AEO-critical**: localized metadata, Open Graph, hreflang, sitemap, JSON-LD article schema.
- Admin pages are **workflow-only** (no SEO): forms, validation, preview, publishing, curation.
- Bilingual: every article has up to two language versions (`ne`, `en`) with **independent publish status**.
- Facebook is the primary traffic source today; sponsor banners and live video come in later slices.

Production stack target:

| Layer | Today (prototype) | Production target |
|-------|-------------------|-------------------|
| Frontend | Next.js App Router | Next.js App Router (unchanged) |
| Public DB / data | Mock JS modules in `/lib/*` | FastAPI service backed by MongoDB |
| Admin persistence | None (visual prototype) | FastAPI admin API + MongoDB |
| Media storage | `/public/images/*.jpg` (committed files) | AWS S3 + CloudFront *or* Cloudinary |
| Auth | None | JWT / session-based admin auth |
| Hosting | Container preview | AWS (compute / DB / object storage / CDN) |

---

## 2. Architecture Overview

### 2.1 Component diagram

```
+------------------+        +-----------------------+        +---------------------+
|  Public visitor  |  --->  |  Next.js App Router   |  --->  |  Next.js metadata   |
|  (mobile / web)  |        |  /[lang]/...          |        |  hreflang / sitemap |
+------------------+        +-----------+-----------+        +---------------------+
                                        |
                          (server fetch via repo adapter)
                                        |
                                        v
                            +-----------------------+
                            |  Public Articles API  |
                            |  /api/public/...      |
                            +-----------+-----------+
                                        |
                                        v
                              +-------------------+
                              |  MongoDB (Atlas)  |
                              +---------+---------+
                                        ^
                                        |
                          +-------------+--------------+
                          |   Admin Articles API       |
                          |   /api/admin/...           |
                          +-------------+--------------+
                                        |
                          (auth + role checks - later)
                                        |
                          +-------------+--------------+
                          |  Admin UI (Next.js /admin) |
                          +----------------------------+
```

### 2.2 Repository / Adapter pattern (frontend side)

The frontend admin and public pages must **never** import MongoDB or fetch the API directly from React components. They go through a service layer:

```
UI components
   │
   ▼
lib/services/articleService.js          ← business rules (publish-validation, language gating)
   │
   ▼
lib/repositories/articlesRepository.js  ← interface contract (re-exports the active adapter)
   │
   ├──> mockArticlesRepository.js        ← used today (reads /lib/articles.js)
   └──> apiArticlesRepository.js         ← built when backend is ready
```

Switching backends is one line in `articlesRepository.js`. The admin UI does not move.

A matching pair will exist for `categories` and `siteSettings`. Slice 1 introduces these adapter files; the backend engineer's deliverable is the FastAPI implementation behind `apiArticlesRepository.js`.

### 2.3 Public vs Admin separation

| Concern | Public (`/api/public/*`) | Admin (`/api/admin/*`) |
|---|---|---|
| Auth | None (read-only) | Required (later: JWT) |
| Caching | Aggressive — CDN / ISR friendly | None |
| Filters | Always filters `translations[lang].publishStatus === "published"` | Returns drafts, missing, archived |
| SEO impact | Drives sitemap, hreflang, metadata, JSON-LD | None — `/admin` is `noindex`, robots-disallowed |
| Rate limit | Public-friendly | Per-user |
| Error verbosity | Minimal | Verbose for editors |

---

## 3. Critical Visibility Rule (do not skip)

An article is **not** published globally. Each language version has its own publish status.

```python
# Pseudocode applied in every public read path
def is_visible(article, lang):
    t = article.translations.get(lang)
    return bool(t) and t.publish_status == "published"
```

Consequences:

1. `/ne/articles/<slug>` returns 404 if `translations.ne.publishStatus != "published"`, even if the EN version is live.
2. `/en/category/<slug>` excludes articles whose EN translation is missing or draft.
3. `sitemap.xml` lists each translated URL **only for the languages where it is published**.
4. `<link rel="alternate" hreflang="...">` is emitted only when the alternate language version is actually published. Never fake an alternate URL.
5. Article-level `status` (draft / published / archived) is an *outer gate* — if `status != "published"`, no language version is publicly visible regardless of per-language status.

Unit-test this rule on day one — it is the single most important behavior of the system.

---

## 4. Data Model — MongoDB

### 4.1 `articles` collection

```json
{
  "_id": "ObjectId",
  "category": "national",                       // FK by slug to categories.slug
  "status": "published",                        // draft | published | archived
  "isFeatured": true,
  "isBreaking": false,
  "publishedAt": "2025-06-18T03:00:00Z",
  "updatedAt":   "2025-06-18T05:30:00Z",
  "createdAt":   "2025-06-17T22:10:00Z",

  "author": {
    "name": "Ramesh K. Bista",
    "slug": "ramesh-k-bista"
  },

  "heroImage": {
    "url": "https://cdn.tpr.example/2025/06/civil-service.jpg",
    "alt": {
      "ne": "काठमाडौंको सिंहदरबारको हवाई दृश्य।",
      "en": "Aerial view of Singha Durbar in Kathmandu."
    }
  },

  "tags": ["civil-service", "reform", "singha-durbar"],

  "translations": {
    "ne": {
      "title": "सरकारले निजामती सेवा सुधारको नयाँ समयतालिका सार्वजनिक गर्‍यो",
      "slug":  "nijamati-sewa-sudhar-samayatalika",
      "excerpt": "...",
      "body":    ["para 1", "para 2"],     // array of paragraphs OR rich block JSON
      "seoTitle": "...",
      "seoDescription": "...",
      "facebookCaption": "...",
      "facebookHook":    "...",
      "facebookHashtags": ["#निजामतीसेवा", "#सुधार"],
      "publishStatus": "published"          // missing | draft | published
    },
    "en": {
      "title": "Government announces new public service reform timeline",
      "slug":  "public-service-reform-timeline",
      "excerpt": "...",
      "body":    ["para 1", "para 2"],
      "seoTitle": "...",
      "seoDescription": "...",
      "facebookCaption": "...",
      "facebookHook":    "...",
      "facebookHashtags": ["#CivilService", "#Reform"],
      "publishStatus": "published"
    }
  }
}
```

#### Allowed enum values

- Article-level `status`: `draft` | `published` | `archived`
- Per-language `publishStatus`: `missing` | `draft` | `published`
- `category`: must match an existing `categories.slug`

#### Field rules

- Slugs are language-specific. `translations.ne.slug` and `translations.en.slug` may differ.
- SEO fields, Facebook fields and image alt text are language-specific.
- `category`, `isFeatured`, `isBreaking`, `author`, `heroImage.url`, `tags` are **shared at article level**.
- `imageAlt` lives under `heroImage.alt.<lang>`, not under each translation, because the asset is shared.

#### Recommended indexes

```js
db.articles.createIndex({ "translations.ne.slug": 1 }, { unique: true, sparse: true });
db.articles.createIndex({ "translations.en.slug": 1 }, { unique: true, sparse: true });
db.articles.createIndex({ "category": 1, "publishedAt": -1 });
db.articles.createIndex({ "status": 1, "publishedAt": -1 });
db.articles.createIndex({ "isFeatured": 1, "publishedAt": -1 });
db.articles.createIndex({ "isBreaking": 1, "publishedAt": -1 });
db.articles.createIndex({ "tags": 1 });
// Full-text (optional, language-specific)
db.articles.createIndex({ "translations.ne.title": "text", "translations.ne.excerpt": "text" }, { name: "text_ne", default_language: "none" });
db.articles.createIndex({ "translations.en.title": "text", "translations.en.excerpt": "text" }, { name: "text_en", default_language: "english" });
```

> Use `sparse: true` on slug indexes so missing translations (no `slug` field) do not collide.

### 4.2 `categories` collection

```json
{
  "_id": "ObjectId",
  "slug": "national",
  "order": 1,
  "labels":         { "ne": "राष्ट्रिय",     "en": "National" },
  "seoTitle":       { "ne": "...",         "en": "..." },
  "seoDescription": { "ne": "...",         "en": "..." }
}
```

MVP categories: `national`, `international`, `sports`. Slug is unique.

### 4.3 `site_settings` collection (single document)

```json
{
  "_id": "singleton",
  "siteName": "The Political Review",
  "titleByLang":   { "ne": "द पोलिटिकल रिभ्यू", "en": "The Political Review" },
  "taglineByLang": { "ne": "नेपाली राजनीति, गहिरो विश्लेषण", "en": "Nepali Politics, Analyzed" },
  "contact": {
    "email": "editor@politicalreview.np",
    "phone": "+977 9801 234 567",
    "whatsapp": "+977 9801 234 567",
    "address": { "ne": "ठमेल, काठमाडौं, नेपाल", "en": "Thamel, Kathmandu, Nepal" }
  },
  "social": {
    "facebookUrl":  "https://facebook.com/...",
    "twitterUrl":   "https://x.com/...",
    "youtubeUrl":   "https://youtube.com/...",
    "instagramUrl": "https://instagram.com/..."
  },
  "seo": {
    "defaultOgImage":    "https://cdn.tpr.example/og/default.jpg",
    "defaultSeoTitleByLang":       { "ne": "...", "en": "..." },
    "defaultSeoDescriptionByLang": { "ne": "...", "en": "..." }
  }
}
```

Return this as a single object from `GET /api/public/site-settings` and `GET /api/admin/site-settings`. The frontend already expects this shape (see `lib/siteConfig.js`).

### 4.4 Future collections (document only, do not implement now)

| Collection | Purpose |
|---|---|
| `homepage_config` | Stores hero article ID(s), section order, enabled sections (e.g. "Most Shared on Facebook"). |
| `breaking_news`   | Active/inactive breaking news strip items with bilingual copy and target URL. |
| `marketing_banners` | Sponsor / ad placements. Per-position, per-language creative, schedule windows. |
| `facebook_items`  | Manually curated Facebook posts/videos to feature on the home page; later possibly synced from Meta API. |
| `audit_logs`      | Append-only log of admin changes: who, what, when, before/after diff. |
| `media_assets`    | Metadata for uploaded images (S3 / Cloudinary) — see §10. |

---

## 5. Validation Rules

All validation runs at the FastAPI layer **and** is mirrored in the frontend service layer for fast UX feedback.

### 5.1 Article-level required fields (any save)

- `category` must reference an existing category slug.
- `author.name` is required.
- `heroImage.url` is **optional for `draft`**, but recommended/required before publishing per editorial policy. Backend should expose a config flag for this so editorial policy can be tightened later without code changes.

### 5.2 Language-version required fields *before* publishing

A language version may move to `publishStatus = "published"` only when **all** of the following are present and non-empty:

- `title`
- `slug`
- `excerpt`
- `body` (non-empty)
- `seoTitle`
- `seoDescription`
- `heroImage.alt[lang]` (image alt text for that language)

If any are missing on a publish attempt, return **422 Unprocessable Entity** with a structured error listing the missing fields.

### 5.3 Slug uniqueness

- Each language's slug must be **unique per language across the `articles` collection**.
- On create / update, if the incoming slug for a language already exists on a different article, return **409 Conflict** with the conflicting article's id.
- An article can keep its own slug (do not return 409 against itself).

### 5.4 Facebook fields

- `facebookCaption`, `facebookHook`, `facebookHashtags` are **not** required to publish the article.
- They are required only when the editorial workflow marks Facebook post status as "ready to share" (later slice).

### 5.5 Slug shape (recommendation)

- ASCII-friendly latin slugs for English. For Nepali, slugs may be transliterated Latin OR Devanagari-encoded — **decide one rule per project and enforce it**. Recommendation: transliterated Latin for both languages so URLs are copy-paste safe across messaging apps. Keep length ≤ 80 chars. Allowed pattern: `^[a-z0-9]+(?:-[a-z0-9]+)*$`.

### 5.6 Server timestamps

- `createdAt` and `updatedAt` are server-set, never accepted from the client.
- `publishedAt` is set to the current server time the **first time** an article transitions to article-level `status = "published"`. Subsequent edits update `updatedAt` but not `publishedAt` (unless the editor explicitly schedules a re-publish — out of scope for now).

---

## 6. Error Handling

| HTTP | Meaning | When |
|---|---|---|
| 400 | Validation error | Malformed body, bad enum, type mismatch |
| 401 | Unauthorized | Missing / expired credential (later, on `/api/admin/*`) |
| 403 | Forbidden | Authenticated but lacks required role |
| 404 | Not found | Missing article / category / unpublished translation requested via public route |
| 409 | Conflict | Duplicate slug for a language |
| 422 | Invalid publish attempt | Trying to publish a translation that is missing required fields |
| 500 | Server error | Unhandled exception — never leak stack to client |

Standard error envelope:

```json
{
  "error": {
    "code": "SLUG_CONFLICT",
    "message": "Slug already exists for English.",
    "details": {
      "lang": "en",
      "slug": "public-service-reform-timeline",
      "conflictsWithArticleId": "abc123"
    }
  }
}
```

---

## 7. SEO / Sitemap / Hreflang — backend impact

The backend is what makes SEO honest. The frontend trusts the API.

### 7.1 Sitemap source of truth

The frontend sitemap is generated from a backend endpoint or via direct DB read at build/runtime. It must include:

- `/ne` and `/en` home pages
- `/ne/<category>` and `/en/<category>` for every active category
- `/ne/contact`, `/en/contact`
- `/ne/editors-desk`, `/en/editors-desk`
- Article URLs **only for language versions that are actually published** (`status == published` AND `translations[lang].publishStatus == published`).

Recommendation: expose `GET /api/public/sitemap-data` returning a minimal payload (URLs + `lastmod`) so the frontend can render `sitemap.xml` quickly without deep joins.

### 7.2 Hreflang source of truth

For an article detail page in language `L`, the API must tell the frontend whether the *other* language (`alt`) is published, and if so, return its slug. Recommendation: include both translations' `slug` and `publishStatus` in the public detail response so the frontend can decide locally without a second call.

```jsonc
// GET /api/public/articles/<slug>?lang=en  (excerpt)
{
  "id": "...",
  "lang": "en",
  "translation": { "title": "...", "slug": "public-service-reform-timeline", "...": "..." },
  "alternates": {
    "ne": { "slug": "nijamati-sewa-sudhar-samayatalika", "published": true },
    "en": { "slug": "public-service-reform-timeline",   "published": true }
  }
}
```

The frontend will only emit a `<link rel="alternate" hreflang="ne">` if `alternates.ne.published === true`.

### 7.3 Metadata sources

The frontend `generateMetadata` consumes:

- `translation.seoTitle`
- `translation.seoDescription`
- `heroImage.alt[lang]`
- `heroImage.url`
- `publishedAt`, `updatedAt`
- `category.labels[lang]`, `category.seoTitle[lang]`, `category.seoDescription[lang]`

Return these fields cleanly in the public detail / list responses so no derived/computed work happens on the client.

### 7.4 Admin noindex rule

- `/admin` is **never** in the sitemap.
- `robots.txt` disallows `/admin`, `/admin/*`, `/api`.
- Admin layout adds `<meta name="robots" content="noindex,nofollow">`.
- Admin pages do not generate hreflang, Open Graph, JSON-LD article schema, or sitemap entries.

The frontend already implements robots disallow and admin sitemap exclusion (see `app/robots.js` and `app/sitemap.js`). Keep it that way when wiring real APIs.

---

## 8. Frontend Repository Adapter — what the frontend will look like

**Files to introduce in Slice 1 (frontend side):**

```
/lib/services/articleService.js             # business rules, input validation, mapping
/lib/repositories/articlesRepository.js     # interface; re-exports active adapter
/lib/repositories/mockArticlesRepository.js # current behavior, reads /lib/articles.js
/lib/repositories/apiArticlesRepository.js  # built when backend is live; uses fetch + NEXT_PUBLIC_API_BASE
```

Matching pairs:

```
/lib/repositories/categoriesRepository.js
/lib/repositories/mockCategoriesRepository.js
/lib/repositories/apiCategoriesRepository.js

/lib/repositories/siteSettingsRepository.js
/lib/repositories/mockSiteSettingsRepository.js
/lib/repositories/apiSiteSettingsRepository.js
```

### 8.1 Repository methods (contract)

```ts
// articlesRepository.js — TypeScript-style contract for clarity
interface ArticlesRepository {
  // Admin
  listArticles(filters: { status?, category?, lang?, search?, page?, limit? }): Promise<AdminListResult>;
  getArticleById(id: string): Promise<AdminArticle | null>;
  createArticle(payload: AdminArticleInput): Promise<AdminArticle>;
  updateArticle(id: string, payload: AdminArticleInput): Promise<AdminArticle>;
  archiveArticle(id: string): Promise<{ id: string, status: "archived" }>;
  publishArticleLanguage(id: string, lang: "ne"|"en"): Promise<AdminArticle>;
  unpublishArticleLanguage(id: string, lang: "ne"|"en"): Promise<AdminArticle>;

  // Public (consumed by public pages, sitemap, metadata)
  getPublicArticleBySlug(lang: "ne"|"en", slug: string): Promise<PublicArticleDetail | null>;
  getPublicArticlesByCategory(lang: "ne"|"en", category: string, opts?: { page?, limit? }): Promise<PublicListResult>;
  getPublicArticles(lang: "ne"|"en", opts?: { category?, page?, limit? }): Promise<PublicListResult>;
  getPublicArticlesForSitemap(): Promise<Array<{ url: string, lastmod: string }>>;
}
```

### 8.2 Switching adapters

```js
// /lib/repositories/articlesRepository.js  (today)
export * from "./mockArticlesRepository";

// /lib/repositories/articlesRepository.js  (after backend is live)
export * from "./apiArticlesRepository";
```

Single-line swap. The admin UI never imports the adapter directly — it imports the service layer, which imports the repository.

### 8.3 Where the admin UI should evolve

The current `/app/admin/page.js` is a single client component holding mock state. In Slice 1 it will:

- Import `articleService` and call `articleService.listArticles({...})`, `articleService.saveTranslation(id, lang, payload)`, etc.
- Surface server-side validation errors using the standard error envelope from §6.
- Continue using its existing tab structure (Dashboard / Articles / Editor / Settings) — no UI rewrite required.

---

## 9. Future API Surface (document, do not build now)

These endpoints are **not** part of the first backend slice. Document them so the schema decisions today don't block tomorrow.

| Endpoint | Purpose | Slice |
|---|---|---|
| `GET /api/admin/homepage-config` / `PUT` | Control hero, section order, enabled modules. | Slice 2 |
| `GET /api/admin/breaking-news` / `POST` / `DELETE` | Active breaking strip items per language. | Slice 2 |
| `GET /api/admin/marketing-banners` / `POST` / `PUT` | Sponsor placements with schedule windows and per-language creative. | Slice 3 |
| `GET /api/admin/facebook-items` / `POST` | Manually curated FB posts/videos featured on home. | Slice 3 |
| `POST /api/admin/media` | Upload media to S3 / Cloudinary, return CDN URL + metadata. | Slice 2/3 |
| `GET /api/admin/audit-logs` | Read-only audit trail. | Later |

---

## 10. Media Storage Plan

**Prototype (today):** images live in `/public/images/*.jpg`, referenced by relative URL.

**Production:** the backend manages uploads.

- **Option A — AWS S3 + CloudFront (recommended for control):**
  - Backend issues a pre-signed PUT URL.
  - Browser uploads directly to S3 (chunked if > 25MB).
  - Backend stores a `media_assets` document.
  - Public access is via CloudFront URL.
- **Option B — Cloudinary (recommended for speed of integration):**
  - Backend signs an upload preset.
  - Browser uploads via Cloudinary widget / SDK.
  - Backend stores returned `secure_url` + metadata.

### 10.1 `media_assets` document shape

```json
{
  "_id": "ObjectId",
  "url": "https://cdn.tpr.example/2025/06/civil-service.jpg",
  "alt": { "ne": "...", "en": "..." },
  "width": 1600,
  "height": 1067,
  "mimeType": "image/jpeg",
  "size": 248133,
  "uploadedBy": { "userId": "...", "name": "Editor" },
  "createdAt": "2025-06-17T22:10:00Z"
}
```

Articles reference `heroImage.url` directly — they do **not** embed the entire `media_assets` document. Alt text on the article (`heroImage.alt[lang]`) is the editorially-decided alt for that article context, even if the media asset has its own default alt.

---

## 11. Auth Plan (placeholder — do not implement now)

- All `/api/admin/*` routes will require auth.
- Public `/api/public/*` routes remain unauthenticated.
- Recommended: JWT issued on email+password sign-in OR a session cookie behind a reverse proxy.
- Roles:
  - `admin` — full access, including settings, categories, archive
  - `editor` — full article CRUD + publish + breaking news + curation
  - `contributor` — create/edit drafts only; cannot publish
- Audit log writes user id + role on every write.
- Frontend admin layout will redirect unauthenticated users to a sign-in page.

---

## 12. Local Development

Recommendations for the backend repo:

- FastAPI + Pydantic v2.
- `motor` (async MongoDB driver) for production; `mongomock` or a real local Mongo for tests.
- `pytest` + `httpx` for endpoint tests.
- Provide `make dev`, `make test`, `make seed`.
- Seed script must populate Nepali AND English sample articles plus the three MVP categories.
- Health endpoint: `GET /api/health` returning `{ ok: true, db: "up" }`.

### 12.1 Test fixtures (recommendation)

Provide three fixtures matching the prototype's seed:

1. National article — both NE and EN published.
2. International article — both NE and EN published.
3. Sports article — NE published, EN `missing`. Use this in tests that prove the visibility rule and hreflang behavior.

---

## 13. Backend Developer Checklist

- [ ] **Create MongoDB collections.** `articles`, `categories`, `site_settings` with indexes from §4.
- [ ] **Implement article schema validation.** Pydantic models matching §4.1, including enum fields.
- [ ] **Implement admin article CRUD endpoints.** §3 of `api-contract.md`.
- [ ] **Implement public article read endpoints with language publish filtering.** Apply the visibility rule from §3 of this doc.
- [ ] **Implement slug uniqueness validation.** Per-language unique index + 409 response (§5.3).
- [ ] **Implement site settings endpoints.** Single-document collection (§4.3).
- [ ] **Implement category endpoints.** §4.2.
- [ ] **(Later) Implement homepage config endpoint.**
- [ ] **(Later) Implement breaking news endpoints.**
- [ ] **(Later) Implement marketing banner endpoints.**
- [ ] **(Later) Implement media upload / storage.**
- [ ] **(Later) Add auth.**
- [ ] **Coordinate with frontend repository adapter.** Match shapes in §8 / `api-contract.md` exactly.
- [ ] **Ensure public APIs support SEO / static generation needs.** Provide `alternates` block on detail responses, expose `sitemap-data` if used.
- [ ] **Provide test fixtures for Nepali and English articles.** Including the NE-only sports fixture.

---

## 14. What this task is and is **not**

- **Is:** the contract and architecture for the future backend, written so a backend engineer can begin implementation without reading project chat history.
- **Is not:** an instruction to build the backend now. The current Next.js prototype keeps using mock data in `/lib/*` until Slice 1 introduces the repository adapter and a real backend is connected.

See also:
- [`/docs/api-contract.md`](./api-contract.md) — request/response shapes per endpoint.
- [`/docs/PRD.md`](./PRD.md) — product requirements and Slice 0 record.


## 9. Slice 2 addendum — `homepage_config` collection

Slice 2 introduces a single curation document the admin maintains and the
public site reads. The frontend already enforces the per-language visibility
rule when resolving the homepage, so the backend only needs to store and
serve the raw config. Visibility is **never** stored here — it is derived
from `articles.translations[lang].publishStatus` at read time.

### 9.1 Collection shape (MongoDB)

```ts
// collection: homepage_config
//
// Convention: a single canonical document with `_id: "default"`. Schemas
// support multiple presets in the future (e.g. holiday curation), but MVP
// only needs one.

{
  _id: "default",                              // string
  featuredArticleId: ObjectId | string | null,
  secondaryFeaturedArticleIds: (ObjectId | string)[],
  sectionOrder: string[],                      // see SECTION_KEYS
  enabledSections: { [sectionKey: string]: boolean },
  categorySectionLimits: {
    latestNews: number,
    national: number,
    international: number,
    sports: number,
    secondaryStories: number,
  },
  showEditorDeskSection: boolean,
  showFacebookSectionPlaceholder: boolean,
  updatedAt: ISODate,
  updatedBy: ObjectId | null,                  // future: editor user id
}
```

### 9.2 Indexes

`_id: "default"` is enough for MVP; no secondary indexes required.

### 9.3 Service responsibilities

`homepage_config_service` (FastAPI):

- `get_config()` → returns the document or, if missing, a deterministic seed
  identical to `/lib/repositories/seedHomepageConfig.js`.
- `save_config(patch, by_user_id)` → upserts `_id: "default"`, sets
  `updatedAt`, validates references exist in `articles`.
- `reset_config()` → deletes the document; future GETs fall back to seed.

`homepage_resolver_service` (read path):

- For a given `lang`, performs the same resolution algorithm as
  `/lib/services/homepageService.js#resolveHomepage`. The frontend will
  switch from local resolution to a thin HTTP client; the algorithm is the
  reference implementation.

### 9.4 Validation rules (server-side parity)

- `sectionOrder` items must be in `SECTION_KEYS` (no unknown blocks).
- `categorySectionLimits.*` clamps to `[1, 12]`.
- Article id references must point to existing `articles._id`. Unknown ids
  are stored but flagged in the admin response so the editor can clean up.
- `updatedAt` is server-set; clients cannot override.

### 9.5 Roles

- `editor` and `admin` may PUT the config.
- Public reads (`GET /api/public/homepage-config`) require no auth.



## 10. Slice 3 addendum — `breaking_news` collection

### 10.1 Collection shape (MongoDB)

```ts
// collection: breaking_news
{
  _id: ObjectId,
  id: string,                         // editor-friendly slug; unique
  label: "Breaking" | "Developing" | "Live" | "Update",
  priority: number,                   // higher first
  isActive: boolean,
  startsAt: ISODate,
  endsAt: ISODate | null,
  linkedArticleId: ObjectId | string | null,
  externalUrl: string,
  translations: {
    ne: { title: string, summary: string, linkLabel: string,
          publishStatus: "published" | "draft" | "missing" },
    en: { title: string, summary: string, linkLabel: string,
          publishStatus: "published" | "draft" | "missing" },
  },
  createdAt: ISODate,
  updatedAt: ISODate,
  updatedBy: ObjectId | null,
}
```

### 10.2 Indexes

- `{ id: 1 }` unique
- `{ isActive: 1, startsAt: -1, priority: -1 }` — drives the public ribbon
  query
- `{ "translations.ne.publishStatus": 1, isActive: 1 }`
- `{ "translations.en.publishStatus": 1, isActive: 1 }`

### 10.3 Public ribbon query

```js
db.breaking_news.find({
  isActive: true,
  startsAt: { $lte: now },
  $or: [{ endsAt: null }, { endsAt: { $gte: now } }],
  [`translations.${lang}.publishStatus`]: "published",
  [`translations.${lang}.title`]: { $exists: true, $ne: "" },
}).sort({ priority: -1, startsAt: -1 }).limit(8);
```

### 10.4 Validation rules (server parity)

- `label` ∈ enum.
- `priority` is an integer (clamp suggestion: `[-100, 200]`).
- `startsAt` required; if `endsAt` is provided it must be strictly after
  `startsAt`.
- `externalUrl` must be empty or start with `http://` / `https://`.
- For any translation with `publishStatus === "published"`, `title` is
  required.
- `id` is unique per collection.

### 10.5 Resolver service

`breaking_news_service.resolve(lang, now)` mirrors
`/lib/services/breakingNewsService.js#resolveBreakingStrip` exactly — same
sort order, same fallback for the link target. The frontend façade can be
swapped for a HTTP client without behavioural change.

### 10.6 Roles

- `editor` may CRUD breaking items.
- `admin` may additionally hard-delete (vs the prototype's soft-delete via
  overlay tombstones).
- Public reads do not require auth.

