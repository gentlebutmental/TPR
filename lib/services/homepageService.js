// =============================================================
// HOMEPAGE SERVICE
//
// Editorial curation logic for the public homepage. Combines
// the homepageRepository (config) with the articleService
// (visibility) and produces a `resolveHomepage(lang)` payload
// the renderer can consume directly.
//
// Visibility rule (sacred):
//   Only translations with publishStatus === "published"
//   appear on the public homepage. If the editor selects an
//   article that isn't published in the current language, we
//   fall back gracefully — the editor sees a warning in admin.
// =============================================================

import { homepageRepository } from "@/lib/repositories/homepageRepository";
import {
  listPublishedArticles,
  hasPublishedTranslation,
  getArticleById,
  subscribeToArticles,
} from "@/lib/services/articleService";
import { CATEGORIES } from "@/lib/categories";
import {
  SECTION_KEYS,
  CATEGORY_SECTION_KEYS,
  SECTION_LABELS,
  SEED_HOMEPAGE_CONFIG,
} from "@/lib/repositories/seedHomepageConfig";

export { SECTION_KEYS, CATEGORY_SECTION_KEYS, SECTION_LABELS };

// ── Reads (config) ──────────────────────────────────────────
export const getHomepageConfig = () => homepageRepository.get();

// ── Writes (admin) ──────────────────────────────────────────
export const saveHomepageConfig = (patch) =>
  homepageRepository.save(patch);

export const resetHomepageConfig = () => homepageRepository.reset();

export const hasHomepageOverlay = () => homepageRepository.hasOverlay();

// ── Subscriptions ───────────────────────────────────────────
/**
 * Subscribe to BOTH homepage config changes AND article changes,
 * because the resolved homepage depends on both.
 */
export const subscribeToHomepage = (handler) => {
  const off1 = homepageRepository.onChange(handler);
  const off2 = subscribeToArticles(handler);
  return () => {
    off1();
    off2();
  };
};

// ── Resolution helpers (server + client safe) ───────────────
const findByIdInPublished = (id, lang) => {
  if (!id) return null;
  const a = getArticleById(id);
  if (!a) return null;
  return hasPublishedTranslation(a, lang) ? a : null;
};

/**
 * Resolve the featured hero article for a given language.
 *   1. configured featuredArticleId, if published in `lang`
 *   2. else: most-recent featured article published in `lang`
 *   3. else: most-recent published article in `lang`
 */
export const resolveFeaturedHero = (lang, config = getHomepageConfig()) => {
  const explicit = findByIdInPublished(config.featuredArticleId, lang);
  if (explicit) return explicit;

  const published = listPublishedArticles(lang).sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
  );
  return published.find((a) => a.isFeatured) || published[0] || null;
};

/**
 * Resolve the secondary stories for a given language.
 * Order matches config; non-published items are skipped; the
 * tail is auto-filled from the latest published list (excluding
 * the hero and any already-included secondaries).
 */
export const resolveSecondaryStories = (
  lang,
  config = getHomepageConfig(),
  excludeIds = []
) => {
  const want = config.categorySectionLimits?.secondaryStories ?? 3;
  const exclude = new Set(excludeIds);
  const result = [];

  for (const id of config.secondaryFeaturedArticleIds || []) {
    if (exclude.has(id)) continue;
    const a = findByIdInPublished(id, lang);
    if (!a) continue;
    result.push(a);
    exclude.add(a.id);
    if (result.length >= want) break;
  }

  if (result.length < want) {
    const published = listPublishedArticles(lang).sort(
      (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
    );
    for (const a of published) {
      if (exclude.has(a.id)) continue;
      result.push(a);
      exclude.add(a.id);
      if (result.length >= want) break;
    }
  }

  return result;
};

/**
 * Resolve a category section (or "latestNews"). Returns a list
 * of published articles for `lang`, optionally excluding ids.
 */
export const resolveSection = (
  key,
  lang,
  config = getHomepageConfig(),
  excludeIds = []
) => {
  const limit = config.categorySectionLimits?.[key] ?? 3;
  const exclude = new Set(excludeIds);
  const all = listPublishedArticles(lang).sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
  );

  let pool = all;
  if (key !== "latestNews" && key !== "secondaryStories") {
    pool = all.filter((a) => a.category === key);
  }
  return pool.filter((a) => !exclude.has(a.id)).slice(0, limit);
};

/**
 * Top-level resolver that returns everything the homepage needs
 * to render in the right order. Pure function — no React.
 */
export const resolveHomepage = (lang, config = getHomepageConfig()) => {
  const order = (config.sectionOrder || SECTION_KEYS).filter(
    (k) => config.enabledSections?.[k] !== false && SECTION_KEYS.includes(k)
  );

  const hero = order.includes("featuredHero")
    ? resolveFeaturedHero(lang, config)
    : null;
  const used = new Set(hero ? [hero.id] : []);

  const secondaries = order.includes("secondaryStories")
    ? resolveSecondaryStories(lang, config, [...used])
    : [];
  for (const a of secondaries) used.add(a.id);

  const sections = [];
  for (const key of order) {
    if (key === "featuredHero" || key === "secondaryStories") continue;
    if (
      key === "editorsDesk" ||
      key === "facebookPlaceholder"
    ) {
      sections.push({ key, type: "static" });
      continue;
    }
    const items = resolveSection(key, lang, config, [...used]);
    sections.push({ key, type: "articles", items });
  }

  return {
    config,
    order,
    hero,
    secondaries,
    sections,
  };
};

// ── Admin helpers (preview-aware) ───────────────────────────
/**
 * Returns metadata about a referenced article id, for the admin
 * curation UI: title, NE/EN publish status, category, hero image,
 * and which languages will currently NOT see it on the homepage.
 */
export const inspectReference = (id) => {
  const a = id ? getArticleById(id) : null;
  if (!a) {
    return {
      ok: false,
      missing: true,
      title: id ? `Unknown article (${id})` : null,
      neStatus: "missing",
      enStatus: "missing",
      visibleNe: false,
      visibleEn: false,
    };
  }
  const ne = a.translations?.ne?.publishStatus || "missing";
  const en = a.translations?.en?.publishStatus || "missing";
  return {
    ok: true,
    article: a,
    title: a.translations?.ne?.title || a.translations?.en?.title || "(untitled)",
    category: a.category,
    heroImage: a.heroImage,
    neStatus: ne,
    enStatus: en,
    visibleNe: ne === "published",
    visibleEn: en === "published",
  };
};

export { SEED_HOMEPAGE_CONFIG };

// Convenience: list of category keys derived from CATEGORIES — handy
// for the admin to render category-section limit controls in order.
export const CATEGORY_KEYS = CATEGORIES.map((c) => c.slug);
