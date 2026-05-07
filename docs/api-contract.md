# API Contract — TPR News

> Practical API reference for the backend developer.
>
> Companion to [`backend-implementation-guide.md`](./backend-implementation-guide.md). That doc explains *why* and *how* — this doc is the contract for *what* to build.
>
> All examples are illustrative. The shapes are normative; the example values are not. Do not implement until Slice 1 begins.

---

## 0. Conventions

- **Base URL (frontend env):** `NEXT_PUBLIC_API_BASE` (e.g. `https://api.politicalreview.np`)
- **Content-Type:** `application/json` (request and response).
- **Auth:** `Authorization: Bearer <jwt>` on `/api/admin/*` once auth ships. Public endpoints are unauthenticated.
- **Pagination:** zero-indexed `page` (default 1), `limit` (default 20, max 100). Responses include `meta.total`, `meta.page`, `meta.limit`, `meta.hasMore`.
- **Languages:** `ne` (default, Nepali), `en` (English).
- **Standard error envelope** — see §10.
- **Public visibility rule (do not skip):** every public endpoint that returns articles MUST filter to `status == "published"` AND `translations[lang].publishStatus == "published"`.

---

## 1. Health

### `GET /api/health`

**Response 200**

```json
{ "ok": true, "db": "up", "version": "0.1.0" }
```

---

## 2. Admin — Articles

All endpoints in this section require authentication once auth ships.

### 2.1 `GET /api/admin/articles`

**Purpose:** list articles for the admin table, including drafts and missing translations.

**Query params**

| Name | Type | Default | Notes |
|---|---|---|---|
| `status`   | enum: `draft|published|archived` | — | filter by article-level status |
| `category` | string slug | — | filter by category slug |
| `lang`     | enum: `ne|en` | — | if provided, filters to articles where `translations[lang]` exists in any state |
| `search`   | string | — | full-text on titles / excerpts |
| `page`     | int | 1 | |
| `limit`    | int | 20 | max 100 |

**Response 200**

```json
{
  "data": [
    {
      "id": "66c1...",
      "category": "national",
      "status": "published",
      "isFeatured": true,
      "isBreaking": false,
      "author": { "name": "Ramesh K. Bista", "slug": "ramesh-k-bista" },
      "heroImage": { "url": "https://cdn.tpr.example/.../hero.jpg" },
      "publishedAt": "2025-06-18T03:00:00Z",
      "updatedAt":   "2025-06-18T05:30:00Z",
      "translations": {
        "ne": { "title": "...", "slug": "nijamati-sewa-sudhar-samayatalika", "publishStatus": "published" },
        "en": { "title": "...", "slug": "public-service-reform-timeline",   "publishStatus": "published" }
      }
    }
  ],
  "meta": { "total": 124, "page": 1, "limit": 20, "hasMore": true }
}
```

> Note: this is the **admin list shape** — it deliberately excludes heavy fields like `body` and `seoDescription` for table performance.

### 2.2 `POST /api/admin/articles`

**Purpose:** create an article. Both translations may be partially populated; missing translations are stored with `publishStatus: "missing"`.

**Request body**

```json
{
  "category": "national",
  "status": "draft",
  "isFeatured": false,
  "isBreaking": false,
  "author": { "name": "Ramesh K. Bista", "slug": "ramesh-k-bista" },
  "heroImage": {
    "url": "https://cdn.tpr.example/.../hero.jpg",
    "alt": { "ne": "...", "en": "..." }
  },
  "tags": ["civil-service", "reform"],
  "translations": {
    "ne": {
      "title": "...", "slug": "...", "excerpt": "...", "body": ["..."],
      "seoTitle": "...", "seoDescription": "...",
      "facebookCaption": "...", "facebookHook": "...", "facebookHashtags": ["#..."],
      "publishStatus": "draft"
    },
    "en": { "publishStatus": "missing" }
  }
}
```

**Response 201:** the full admin article (see 2.3).

**Errors:** 400 validation, 409 slug conflict.

### 2.3 `GET /api/admin/articles/{id}`

**Purpose:** fetch a full article for editing.

**Response 200** (full admin shape — every field, both translations)

```json
{
  "id": "66c1...",
  "category": "national",
  "status": "published",
  "isFeatured": true,
  "isBreaking": false,
  "createdAt":   "2025-06-17T22:10:00Z",
  "publishedAt": "2025-06-18T03:00:00Z",
  "updatedAt":   "2025-06-18T05:30:00Z",
  "author": { "name": "Ramesh K. Bista", "slug": "ramesh-k-bista" },
  "heroImage": {
    "url": "https://cdn.tpr.example/.../hero.jpg",
    "alt": { "ne": "काठमाडौंको...", "en": "Aerial view..." }
  },
  "tags": ["civil-service", "reform", "singha-durbar"],
  "translations": {
    "ne": {
      "title": "...",
      "slug": "nijamati-sewa-sudhar-samayatalika",
      "excerpt": "...",
      "body": ["para 1", "para 2"],
      "seoTitle": "...",
      "seoDescription": "...",
      "facebookCaption": "...",
      "facebookHook": "...",
      "facebookHashtags": ["#..."],
      "publishStatus": "published"
    },
    "en": { "...": "same shape, may be missing/draft/published" }
  }
}
```

**Errors:** 404 if id not found.

### 2.4 `PUT /api/admin/articles/{id}`

**Purpose:** full update. Body shape identical to `POST`. Server-set fields (`createdAt`, `updatedAt`, `publishedAt`) are ignored if provided in the body.

**Response 200:** full admin article.

**Errors:** 400 validation, 404, 409 slug conflict.

### 2.5 `DELETE /api/admin/articles/{id}`

**Purpose:** archive an article (soft delete). Sets `status = "archived"`. The frontend treats archived articles as not visible.

Recommendation: do **not** hard-delete. If a true delete is ever needed, add a separate `?hard=true` flag gated to admin role only.

**Response 200**

```json
{ "id": "66c1...", "status": "archived" }
```

### 2.6 `POST /api/admin/articles/{id}/publish`

**Purpose:** publish the article overall, or a specific language version.

**Request body**

```jsonc
// publish a specific language version
{ "lang": "en" }

// or publish the article overall (also bumps article-level status to "published")
{ "all": true }
```

**Behavior**

- If `lang` is supplied: validate that all required fields for that language exist (see backend guide §5.2). If valid, set `translations[lang].publishStatus = "published"`. If article-level `status` is `draft`, also bump it to `published` and set `publishedAt` if unset.
- If `all: true`: validate every language version that is currently `draft`; either publish them all or 422 with the per-language list of missing fields.

**Response 200:** full admin article.

**Errors:** 404, 422 (validation prevents publish).

### 2.7 `POST /api/admin/articles/{id}/unpublish`

**Request body**

```jsonc
{ "lang": "en" }      // unpublish one language → publishStatus becomes "draft"
{ "all": true }       // unpublish article overall → status becomes "draft", per-language stays as is
```

**Response 200:** full admin article.

---

## 3. Public — Articles

No authentication. Every endpoint MUST apply the visibility rule.

### 3.1 `GET /api/public/articles`

**Query params**

| Name | Type | Required | Notes |
|---|---|---|---|
| `lang`     | enum: `ne|en` | yes | |
| `category` | string slug | no | |
| `featured` | bool | no | optional convenience filter |
| `breaking` | bool | no | optional |
| `page`     | int | no, default 1 | |
| `limit`    | int | no, default 12 | max 50 |

**Response 200** — public *card* shape (light, list-friendly)

```json
{
  "data": [
    {
      "id": "66c1...",
      "lang": "en",
      "category": { "slug": "national", "label": "National" },
      "title": "Government announces new public service reform timeline",
      "slug": "public-service-reform-timeline",
      "excerpt": "...",
      "heroImage": {
        "url": "https://cdn.tpr.example/.../hero.jpg",
        "alt": "Aerial view of Singha Durbar in Kathmandu."
      },
      "author": "Ramesh K. Bista",
      "publishedAt": "2025-06-18T03:00:00Z",
      "isFeatured": true,
      "isBreaking": false
    }
  ],
  "meta": { "total": 38, "page": 1, "limit": 12, "hasMore": true }
}
```

### 3.2 `GET /api/public/articles/{slug}`

**Query params**

| Name | Type | Required |
|---|---|---|
| `lang` | enum: `ne|en` | yes |

**Lookup rule:** `articles.findOne({ "translations.<lang>.slug": slug, status: "published", "translations.<lang>.publishStatus": "published" })`. Return **404** if not found.

**Response 200** — public *detail* shape

```json
{
  "id": "66c1...",
  "lang": "en",
  "category": {
    "slug": "national",
    "label": "National",
    "seoTitle": "National News & Analysis — The Political Review",
    "seoDescription": "..."
  },
  "author": { "name": "Ramesh K. Bista", "slug": "ramesh-k-bista" },
  "isFeatured": true,
  "isBreaking": false,
  "publishedAt": "2025-06-18T03:00:00Z",
  "updatedAt":   "2025-06-18T05:30:00Z",
  "tags": ["civil-service", "reform", "singha-durbar"],
  "heroImage": {
    "url": "https://cdn.tpr.example/.../hero.jpg",
    "alt": "Aerial view of Singha Durbar in Kathmandu."
  },
  "translation": {
    "title": "Government announces new public service reform timeline",
    "slug": "public-service-reform-timeline",
    "excerpt": "...",
    "body": ["para 1", "para 2"],
    "seoTitle": "...",
    "seoDescription": "...",
    "facebookCaption": "The government has just laid out a 3-year plan...",
    "facebookHook": "Three things inside the reform plan...",
    "facebookHashtags": ["#CivilService", "#Reform"]
  },
  "alternates": {
    "ne": { "slug": "nijamati-sewa-sudhar-samayatalika", "published": true },
    "en": { "slug": "public-service-reform-timeline",   "published": true }
  }
}
```

> The frontend will only emit a `<link rel="alternate" hreflang="ne">` if `alternates.ne.published === true`. If the alternate is not published, the API may still expose the slug — but the frontend MUST not link to it.

### 3.3 `GET /api/public/categories/{categorySlug}/articles`

Identical to `GET /api/public/articles?category=<slug>` and returns the same card shape. Provided as a clean RESTful alternative.

**Errors:** 404 if `categorySlug` does not exist.

### 3.4 `GET /api/public/sitemap-data` *(optional but recommended)*

**Purpose:** returns the minimal data the frontend needs to generate `sitemap.xml` without deep joins.

**Response 200**

```json
{
  "static": [
    { "path": "/ne",                "lastmod": "2025-06-18T03:00:00Z" },
    { "path": "/en",                "lastmod": "2025-06-18T03:00:00Z" },
    { "path": "/ne/national",       "lastmod": "2025-06-18T03:00:00Z" },
    { "path": "/en/national",       "lastmod": "2025-06-18T03:00:00Z" },
    { "path": "/ne/contact",        "lastmod": "2025-06-18T03:00:00Z" },
    { "path": "/ne/editors-desk",   "lastmod": "2025-06-18T03:00:00Z" }
  ],
  "articles": [
    { "path": "/ne/articles/nijamati-sewa-sudhar-samayatalika", "lastmod": "2025-06-18T05:30:00Z" },
    { "path": "/en/articles/public-service-reform-timeline",   "lastmod": "2025-06-18T05:30:00Z" }
  ]
}
```

The response MUST exclude any article path whose language version is not published.

---

## 4. Categories

### 4.1 `GET /api/public/categories?lang=<ne|en>`

**Response 200**

```json
{
  "data": [
    { "slug": "national",      "label": "National",      "seoTitle": "...", "seoDescription": "..." },
    { "slug": "international", "label": "International", "seoTitle": "...", "seoDescription": "..." },
    { "slug": "sports",        "label": "Sports",        "seoTitle": "...", "seoDescription": "..." }
  ]
}
```

Returns labels and SEO metadata in the requested language only.

### 4.2 `GET /api/admin/categories`

Returns all bilingual fields (both NE and EN labels and SEO).

```json
{
  "data": [
    {
      "id": "...",
      "slug": "national",
      "order": 1,
      "labels":         { "ne": "राष्ट्रिय",     "en": "National" },
      "seoTitle":       { "ne": "...",         "en": "..." },
      "seoDescription": { "ne": "...",         "en": "..." }
    }
  ]
}
```

### 4.3 `POST /api/admin/categories`

**Request body** matches the admin item shape above (without `id`). Slug must be unique. **Errors:** 409 on duplicate slug.

### 4.4 `PUT /api/admin/categories/{id}`

Full update. Same body shape.

---

## 5. Site Settings

### 5.1 `GET /api/public/site-settings`

Returns the public-safe subset (no internal fields).

```json
{
  "siteName": "The Political Review",
  "titleByLang":   { "ne": "द पोलिटिकल रिभ्यू", "en": "The Political Review" },
  "taglineByLang": { "ne": "नेपाली राजनीति, गहिरो विश्लेषण", "en": "Nepali Politics, Analyzed" },
  "contact": {
    "email": "editor@politicalreview.np",
    "phone": "+977 9801 234 567",
    "whatsapp": "+977 9801 234 567",
    "address": { "ne": "...", "en": "..." }
  },
  "social": {
    "facebookUrl":  "https://facebook.com/...",
    "twitterUrl":   "https://x.com/...",
    "youtubeUrl":   "https://youtube.com/...",
    "instagramUrl": "https://instagram.com/..."
  },
  "seo": {
    "defaultOgImage":              "https://cdn.tpr.example/og/default.jpg",
    "defaultSeoTitleByLang":       { "ne": "...", "en": "..." },
    "defaultSeoDescriptionByLang": { "ne": "...", "en": "..." }
  }
}
```

### 5.2 `GET /api/admin/site-settings`

Returns the same shape as the public version (no extra internal fields today, but reserved for future fields like `analyticsId`, `metaPixelId`, `notificationEmail`).

### 5.3 `PUT /api/admin/site-settings`

Full replace. Idempotent. **Response 200** with the updated document.

---

## 6. Future endpoints (document only)

These are out of scope for the first backend slice. Shapes are reserved.

### 6.1 `GET / PUT /api/admin/homepage-config`

Controls the homepage curation panel. Single document.

```json
{
  "hero": { "articleId": "66c1..." },
  "sections": [
    { "key": "latest",       "enabled": true,  "order": 1 },
    { "key": "facebook",     "enabled": true,  "order": 2 },
    { "key": "mostShared",   "enabled": true,  "order": 3 },
    { "key": "trending",     "enabled": false, "order": 4 }
  ]
}
```

### 6.2 `GET / POST / PATCH / DELETE /api/admin/breaking-news`

Collection of breaking-news items. Bilingual.

```json
{
  "id": "...",
  "isActive": true,
  "startsAt": "2025-06-18T03:00:00Z",
  "endsAt":   "2025-06-18T18:00:00Z",
  "text":      { "ne": "...", "en": "..." },
  "linkUrl":   { "ne": "/ne/articles/...", "en": "/en/articles/..." }
}
```

### 6.3 `GET / POST / PUT /api/admin/marketing-banners`

```json
{
  "id": "...",
  "position": "home-hero | category-top | article-mid",
  "creative": {
    "ne": { "imageUrl": "...", "linkUrl": "...", "alt": "..." },
    "en": { "imageUrl": "...", "linkUrl": "...", "alt": "..." }
  },
  "sponsorLabel": "Sponsored",
  "startsAt": "...",
  "endsAt":   "...",
  "isActive": true
}
```

### 6.4 `GET / POST /api/admin/facebook-items`

```json
{
  "id": "...",
  "type": "post | video | live",
  "facebookPostUrl": "https://www.facebook.com/...",
  "caption": { "ne": "...", "en": "..." },
  "thumbnailUrl": "...",
  "isPinned": false,
  "createdAt": "..."
}
```

### 6.5 `POST /api/admin/media`

- Server returns either an upload URL (S3 pre-signed PUT) or a Cloudinary signed payload.
- After upload, frontend `POST`s the metadata; backend persists `media_assets` and returns the document.

---

## 7. Validation Rules (summary)

From the backend implementation guide, restated here for quick reference.

### 7.1 Article-level

- `category` required.
- `author.name` required.
- `heroImage.url` optional for `draft`, recommended/required at publish (configurable).

### 7.2 Per-language (required to publish that language)

- `title`, `slug`, `excerpt`, `body`, `seoTitle`, `seoDescription`, and `heroImage.alt[<lang>]` must exist and be non-empty.

### 7.3 Slug uniqueness

- `translations.<lang>.slug` is unique across the `articles` collection per language.
- A 409 response carries the conflicting article id in `error.details.conflictsWithArticleId`.

### 7.4 Slug format (recommendation)

- `^[a-z0-9]+(?:-[a-z0-9]+)*$`, length ≤ 80.

### 7.5 Facebook fields

- Not required to publish the article. Required only when marking the FB post status "ready" (later slice).

---

## 8. Response Shapes — quick index

For implementation convenience, here is the full set of response shapes the frontend repository adapter will consume:

| Shape | Used by | Defined in |
|---|---|---|
| **AdminArticleListItem** | Admin Articles table | §2.1 |
| **AdminArticleFull** | Admin Article Editor | §2.3 |
| **PublicArticleCard** | Home, category lists, related lists | §3.1 |
| **PublicArticleDetail** | Article detail page, hreflang, OG | §3.2 |
| **PublicSitemapData** | `app/sitemap.js` | §3.4 |
| **PublicCategory** | Category nav, category metadata | §4.1 |
| **AdminCategory** | Admin category settings | §4.2 |
| **PublicSiteSettings** | Header, Footer, default SEO | §5.1 |
| **AdminSiteSettings** | Settings panel | §5.2 |

---

## 9. Auth (later)

- All `/api/admin/*` endpoints require a valid bearer token.
- Role enforcement on writes:
  - `contributor` → can create/update articles, can set `publishStatus = "draft"` only. Cannot call `/publish`.
  - `editor` → full article control, breaking news, homepage config.
  - `admin` → everything, including categories and settings.
- 401 if missing / expired token. 403 if wrong role.

---

## 10. Error Envelope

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

| HTTP | `error.code` examples |
|---|---|
| 400 | `VALIDATION_ERROR`, `BAD_ENUM`, `MISSING_FIELD` |
| 401 | `UNAUTHENTICATED` |
| 403 | `FORBIDDEN_ROLE` |
| 404 | `NOT_FOUND`, `TRANSLATION_NOT_PUBLISHED` |
| 409 | `SLUG_CONFLICT`, `CATEGORY_SLUG_CONFLICT` |
| 422 | `PUBLISH_VALIDATION_FAILED` (with `details.missingFields: { ne: [...], en: [...] }`) |
| 500 | `INTERNAL_ERROR` |

---

## 11. Out of scope for the first backend slice

- Real Meta Graph API integration (manual sharing only for now).
- Live video ingestion.
- Government promises tracker.
- RAG / semantic search.
- n8n / scheduled automation.
- Real-time analytics ingestion (page-view counters, share counts).

These are reserved in the model only — no endpoints required yet.


## 8. Slice 2 addendum — Homepage curation endpoints

> Status: contract only. Implemented client-side via
> `/lib/services/homepageService.js` against a localStorage-backed mock. The
> shapes below are what the future FastAPI backend MUST return so the
> frontend façade can be swapped without UI changes.

### 8.1 `GET /api/public/homepage-config?lang=ne|en`

Read-only, public, no auth. Returns the resolved homepage payload that the
public site renders. The server applies the per-language visibility rule.

**Request**

```http
GET /api/public/homepage-config?lang=ne
```

**Response (200)**

```jsonc
{
  "lang": "ne",
  "config": {
    "featuredArticleId": "art-federal-reform-2025",
    "secondaryFeaturedArticleIds": ["art-budget-debate-2025", "..."],
    "sectionOrder": ["featuredHero","secondaryStories","latestNews","national","international","sports","editorsDesk","facebookPlaceholder"],
    "enabledSections": { "featuredHero": true, "secondaryStories": true, "...": true },
    "categorySectionLimits": { "latestNews": 6, "national": 3, "international": 3, "sports": 3, "secondaryStories": 3 },
    "showEditorDeskSection": true,
    "showFacebookSectionPlaceholder": true,
    "updatedAt": "2025-06-18T12:00:00+05:45"
  },
  "hero":         { /* ArticleSummary */ },
  "secondaries": [ { /* ArticleSummary */ } ],
  "sections": [
    { "key": "latestNews",     "type": "articles", "items": [ { /* ArticleSummary */ } ] },
    { "key": "national",       "type": "articles", "items": [ ... ] },
    { "key": "international",  "type": "articles", "items": [ ... ] },
    { "key": "sports",         "type": "articles", "items": [ ... ] },
    { "key": "editorsDesk",    "type": "static" },
    { "key": "facebookPlaceholder", "type": "static" }
  ]
}
```

`ArticleSummary` follows the existing public article shape (id, category,
heroImage, isFeatured, isBreaking, publishedAt, author, and the requested
language's translation fields only).

### 8.2 `GET /api/admin/homepage-config`

**Auth**: Bearer JWT, role `editor` or `admin`.
Returns the **raw** config document for the admin UI (no per-language
resolution). Includes `_warnings[]` listing references to articles that no
longer exist or are unpublished in one or both languages, so the editor can
fix them.

```jsonc
{
  "config": { /* raw document, see backend-implementation-guide §9.1 */ },
  "warnings": [
    { "field": "featuredArticleId",
      "value": "art-foo",
      "issue": "ne_not_published" },
    { "field": "secondaryFeaturedArticleIds[2]",
      "value": "art-bar",
      "issue": "article_not_found" }
  ]
}
```

### 8.3 `PUT /api/admin/homepage-config`

**Auth**: Bearer JWT, role `editor` or `admin`.
Replaces the canonical config. Server validates per
`backend-implementation-guide §9.4`. Returns the persisted document and the
same `warnings` shape as GET.

**Request**

```jsonc
{
  "featuredArticleId": "art-federal-reform-2025",
  "secondaryFeaturedArticleIds": ["art-budget-debate-2025", "..."],
  "sectionOrder": [ "featuredHero", "secondaryStories", "..." ],
  "enabledSections": { "featuredHero": true, "..." },
  "categorySectionLimits": { "latestNews": 6, "..." },
  "showEditorDeskSection": true,
  "showFacebookSectionPlaceholder": true
}
```

**Errors**

- `400 Bad Request` — schema/validation failure (unknown section key, limits
  out of range, etc.). Body: `{ "code": "validation_error", "errors": [...] }`.
- `401/403` — auth/role mismatch.

### 8.4 `POST /api/admin/homepage-config/reset`

**Auth**: Bearer JWT, role `admin`.
Deletes the canonical document; subsequent reads return the seed. Useful for
parity with the prototype's "Reset to default" action.

### 8.5 Caching headers (production guidance)

- `GET /api/public/homepage-config` → `Cache-Control: public, max-age=60,
  stale-while-revalidate=300`. Editors expect homepage changes to propagate
  within ~60 s; that is acceptable for a Facebook-first newsroom.
- `GET /api/admin/homepage-config` → `Cache-Control: no-store`.

### 8.6 Frontend swap-in plan

Today: `homepageRepository` → `mockHomepageRepository` (seed + localStorage).
Tomorrow: `homepageRepository` → `httpHomepageRepository` (calls the three
endpoints above). The façade is the only thing that changes.



## 9. Slice 3 addendum — Breaking News endpoints

> Status: contract only. Implemented client-side via
> `/lib/services/breakingNewsService.js` against a localStorage-backed mock.
> The shapes below are what the future FastAPI backend MUST return so the
> frontend façade can be swapped without UI changes.

### 9.1 `GET /api/public/breaking-news?lang=ne|en`

Read-only, public, no auth. Returns the resolved breaking strip for the
requested language. The server applies the visibility rule.

**Response (200)**

```jsonc
{
  "lang": "ne",
  "items": [
    {
      "id": "br-federal-reform-update",
      "label": "Breaking",
      "priority": 100,
      "title": "...",
      "summary": "...",
      "linkLabel": "...",
      "href": "/ne/articles/...",  // already language-aware
      "isExternal": false,
      "startsAt": "2025-06-18T08:30:00+05:45",
      "updatedAt": "2025-06-18T08:30:00+05:45"
    }
  ]
}
```

`Cache-Control: public, max-age=30, stale-while-revalidate=60`. Breaking
news propagates fast.

### 9.2 `GET /api/admin/breaking-news`

**Auth**: Bearer JWT, role `editor` or `admin`.

```jsonc
{
  "items": [ /* raw breaking_news document */ ],
  "warnings": [
    { "id": "br-foo", "field": "linkedArticleId",
      "issue": "article_not_found" | "ne_not_published" | "en_not_published" }
  ]
}
```

`Cache-Control: no-store`.

### 9.3 `POST /api/admin/breaking-news`

Creates a new item. Body matches the document shape (excluding `_id`,
`createdAt`, `updatedAt`, `updatedBy` — server-set). Server validates per
backend-implementation-guide §10.4. Returns the persisted document plus
warnings.

### 9.4 `GET /api/admin/breaking-news/{id}`

Returns one document with its warnings.

### 9.5 `PUT /api/admin/breaking-news/{id}`

Updates the document. Same validation as POST. Returns the persisted
document plus warnings.

### 9.6 `DELETE /api/admin/breaking-news/{id}`

**Auth**: Bearer JWT, role `editor` (soft-delete by setting
`isActive=false`) or `admin` (hard delete from the collection). The
prototype's soft-delete via overlay tombstones is functionally equivalent
to the editor flow.

### 9.7 Errors

- `400` — validation failure
  `{ "code": "validation_error", "errors": [...] }`
- `401/403` — auth/role mismatch
- `404` — id not found

### 9.8 Frontend swap-in plan

Today: `breakingNewsRepository → mockBreakingNewsRepository` (seed +
localStorage). Tomorrow: `breakingNewsRepository → httpBreakingNewsRepository`
(thin client over the six endpoints above). The façade is the only swap; UI
and `breakingNewsService` remain unchanged.

