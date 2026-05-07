// =============================================================
// ARTICLE SERVICE
//
// All UI/page code reads & writes articles ONLY through this
// service. The service is the home of:
//   - Visibility rules (per-language `publishStatus` enforcement)
//   - Validation (slug uniqueness, required fields per language)
//   - Translation/visibility helpers
//   - Admin actions (create/update/delete/publish/unpublish)
//
// The actual persistence is delegated to `articlesRepository`,
// which today is a local mock and tomorrow can be a HTTP client
// against a FastAPI/Mongo backend.
// =============================================================

import { articlesRepository } from "@/lib/repositories/articlesRepository";
import { VALID_CATEGORY_SLUGS } from "@/lib/categories";

// ── Translation helpers ─────────────────────────────────────
export const getTranslation = (article, lang) =>
  article && article.translations ? article.translations[lang] || null : null;

/**
 * Public visibility predicate. An article is "live" in a given
 * language ONLY if it has a published translation with both a
 * non-empty title and slug. This is the single source of truth
 * for visibility — pages, sitemap and hreflang must use it.
 */
export const hasPublishedTranslation = (article, lang) => {
  const t = getTranslation(article, lang);
  return !!(t && t.publishStatus === "published" && t.title && t.slug);
};

/**
 * For hreflang: returns the alternate-language slug for an
 * article ONLY if its alternate translation is published.
 */
export const getAlternateSlug = (article, alternateLang) => {
  const t = getTranslation(article, alternateLang);
  if (!t || t.publishStatus !== "published") return null;
  return t.slug || null;
};

// ── Slug helpers ────────────────────────────────────────────
export const slugify = (input = "") => {
  const trimmed = String(input).trim().toLowerCase();
  // Keep Devanagari + Latin alphanumerics; convert spaces to hyphens.
  return trimmed
    .replace(/[\s/]+/g, "-")
    .replace(/[^\u0900-\u097Fa-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
};

// ── Reads (public surface) ──────────────────────────────────
export const listAllArticles = () => articlesRepository.list();

export const listPublishedArticles = (lang) =>
  articlesRepository.list().filter((a) => hasPublishedTranslation(a, lang));

export const listPublishedByCategory = (lang, categorySlug) =>
  listPublishedArticles(lang).filter((a) => a.category === categorySlug);

export const getFeaturedArticle = (lang) => {
  const list = listPublishedArticles(lang);
  return list.find((a) => a.isFeatured) || list[0] || null;
};

export const getArticleBySlug = (lang, slug) => {
  if (!slug) return null;
  return (
    articlesRepository.list().find((a) => {
      const t = getTranslation(a, lang);
      return t && t.slug === slug;
    }) || null
  );
};

export const getArticleById = (id) => articlesRepository.getById(id);

// ── Validation ──────────────────────────────────────────────
const REQUIRED_PUBLISHED_FIELDS = [
  "title",
  "slug",
  "excerpt",
  "imageAlt",
];

/**
 * Validates an article record before persistence.
 * Returns { ok, errors: { article: [], ne: {field: msg}, en: {field: msg} } }.
 *
 * Rules:
 *   - id, category, author, heroImage required
 *   - category must be a known slug
 *   - At least one translation must have publishStatus !== "missing"
 *     (i.e., the record means something in at least one language)
 *   - For any translation marked "published":
 *       title, slug, excerpt, imageAlt must be present
 *       slug must be unique among published translations of OTHER articles
 *         in the same language
 *   - publishStatus must be one of 'published'|'draft'|'missing'
 */
export const validateArticle = (article, allArticles = listAllArticles()) => {
  const errors = { article: [], ne: {}, en: {} };

  if (!article) {
    errors.article.push("No article record provided.");
    return { ok: false, errors };
  }
  if (!article.id) errors.article.push("Article id is required.");
  if (!article.category) errors.article.push("Category is required.");
  else if (!VALID_CATEGORY_SLUGS.includes(article.category))
    errors.article.push(`Unknown category: ${article.category}`);

  if (!article.author || !String(article.author).trim())
    errors.article.push("Author is required.");
  if (!article.heroImage || !String(article.heroImage).trim())
    errors.article.push("Hero image path is required.");

  const validStatuses = ["published", "draft", "missing"];
  let anyMeaningful = false;

  for (const lang of ["ne", "en"]) {
    const t = (article.translations || {})[lang];
    if (!t) continue;
    const ps = t.publishStatus || "missing";
    if (!validStatuses.includes(ps)) {
      errors[lang].publishStatus = `Invalid status: ${ps}`;
      continue;
    }
    if (ps !== "missing") anyMeaningful = true;

    if (ps === "published") {
      for (const f of REQUIRED_PUBLISHED_FIELDS) {
        if (!t[f] || !String(t[f]).trim()) {
          errors[lang][f] = `${f} is required to publish.`;
        }
      }
      if (
        !Array.isArray(t.body) ||
        t.body.length === 0 ||
        !t.body.some((p) => p && String(p).trim())
      ) {
        errors[lang].body = "Body must have at least one paragraph to publish.";
      }
    }

    if (t.slug) {
      const collision = allArticles.find(
        (a) =>
          a.id !== article.id &&
          getTranslation(a, lang) &&
          getTranslation(a, lang).slug === t.slug &&
          getTranslation(a, lang).publishStatus !== "missing"
      );
      if (collision) {
        errors[lang].slug = `Slug "${t.slug}" is already used by another ${lang.toUpperCase()} article.`;
      }
    }
  }

  if (!anyMeaningful) {
    errors.article.push(
      "At least one of NE or EN must be a draft or published translation."
    );
  }

  const ok =
    errors.article.length === 0 &&
    Object.keys(errors.ne).length === 0 &&
    Object.keys(errors.en).length === 0;

  return { ok, errors };
};

// ── Factories ───────────────────────────────────────────────
export const createBlankArticle = () => {
  const id = `art-new-${Date.now().toString(36)}`;
  const nowIso = new Date().toISOString();
  return {
    id,
    category: "national",
    status: "draft",
    isFeatured: false,
    isBreaking: false,
    publishedAt: nowIso,
    updatedAt: nowIso,
    author: "",
    heroImage: "/images/hero.jpg",
    tags: [],
    translations: {
      ne: blankTranslation(),
      en: blankTranslation(),
    },
  };
};

export const blankTranslation = () => ({
  title: "",
  slug: "",
  excerpt: "",
  body: [],
  imageAlt: "",
  seoTitle: "",
  seoDescription: "",
  facebookCaption: "",
  facebookHook: "",
  facebookHashtags: [],
  publishStatus: "missing",
});

// ── Writes (admin surface) ──────────────────────────────────
/**
 * Create or update an article. Throws if validation fails.
 * Returns the persisted article record.
 */
export const saveArticle = (draft) => {
  const all = listAllArticles();
  const { ok, errors } = validateArticle(draft, all);
  if (!ok) {
    const err = new Error("Article validation failed.");
    err.validation = errors;
    throw err;
  }
  return articlesRepository.upsert(draft);
};

/**
 * Toggle the publish status of one translation.
 * If publishing, the translation must already pass `validateArticle`
 * with that language at "published".
 */
export const setTranslationPublishStatus = (id, lang, nextStatus) => {
  if (!["published", "draft", "missing"].includes(nextStatus)) {
    throw new Error(`Invalid status: ${nextStatus}`);
  }
  const article = articlesRepository.getById(id);
  if (!article) throw new Error(`Article not found: ${id}`);

  const next = JSON.parse(JSON.stringify(article));
  next.translations = next.translations || {};
  next.translations[lang] = next.translations[lang] || blankTranslation();
  next.translations[lang].publishStatus = nextStatus;

  // Validate, but allow drafts/missing to pass even when fields are empty.
  const { ok, errors } = validateArticle(next, listAllArticles());
  if (!ok) {
    const err = new Error("Cannot change publish status — validation failed.");
    err.validation = errors;
    throw err;
  }
  return articlesRepository.upsert(next);
};

export const deleteArticle = (id) => articlesRepository.remove(id);

export const resetSeedData = () => articlesRepository.reset();

export const hasOverlay = () => articlesRepository.hasOverlay();

// ── Subscriptions ───────────────────────────────────────────
export const subscribeToArticles = (handler) =>
  articlesRepository.onChange(handler);
