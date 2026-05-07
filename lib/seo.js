// =============================================================
// SEO / OG HELPERS — language-aware metadata builders.
// Designed for Next.js App Router `generateMetadata` functions.
//
// Slice-4 hardening:
//   - Strict per-language hreflang (no fake alternates for unpublished translations).
//   - x-default always points to the DEFAULT_LANGUAGE canonical when an alternate exists.
//   - Open Graph images carry width/height/alt; og:locale:alternate when bilingual.
//   - Twitter card carries handle when configured.
//   - Article OG carries published/modified time, section, tags, author.
// =============================================================

import {
  site,
  DEFAULT_LANGUAGE,
  isValidLang,
  otherLang,
  SWITCHABLE_STATIC_PATHS,
} from "@/lib/siteConfig";
import { getCategory } from "@/lib/categories";
import { getAlternateSlug, getTranslation } from "@/lib/articles";

const baseUrl =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_BASE_URL) ||
  "http://localhost:3000";

const stripTrailing = (s = "") => (s.endsWith("/") ? s.slice(0, -1) : s);

export const absoluteUrl = (path = "") => {
  const p = path.startsWith("/") ? path : "/" + path;
  return stripTrailing(baseUrl) + p;
};

// -------------------------------------------------------------
// Path helpers
// -------------------------------------------------------------
export const langPath = (lang, subPath = "") => {
  const clean = subPath.replace(/^\//, "");
  return clean ? `/${lang}/${clean}` : `/${lang}`;
};

const ogLocale = (lang) => (lang === "ne" ? "ne_NP" : "en_US");

// Default OG image dimensions for FB / Twitter large card.
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;

// -------------------------------------------------------------
// Alternate language links (hreflang) — STATIC pages
//
// Returns { canonical, languages: { ne, en, x-default } } only
// when the path is in SWITCHABLE_STATIC_PATHS (i.e. has a 1:1
// alternate). Article alternates use `getArticleAlternates`.
// -------------------------------------------------------------
export const getAlternateLanguageLinks = (lang, subPath = "") => {
  if (!isValidLang(lang)) lang = DEFAULT_LANGUAGE;
  const alt = otherLang(lang);
  const canPath = langPath(lang, subPath);
  const cleanSub = subPath.replace(/^\//, "");
  const languages = {};

  // Self
  languages[lang] = absoluteUrl(canPath);

  // Alternate + x-default — only when the path is mirrored in both languages.
  if (SWITCHABLE_STATIC_PATHS.has(cleanSub)) {
    languages[alt] = absoluteUrl(langPath(alt, subPath));
    languages["x-default"] = absoluteUrl(langPath(DEFAULT_LANGUAGE, subPath));
  }
  return {
    canonical: absoluteUrl(canPath),
    languages,
  };
};

// -------------------------------------------------------------
// Article alternates — ONLY emit hreflang for published translations
// -------------------------------------------------------------
export const getArticleAlternates = (article, lang) => {
  const alt = otherLang(lang);
  const selfT = getTranslation(article, lang);
  const altSlug = getAlternateSlug(article, alt); // returns null unless alt is published

  const selfUrl = selfT
    ? absoluteUrl(langPath(lang, `articles/${selfT.slug}`))
    : absoluteUrl(langPath(lang, ""));

  const languages = { [lang]: selfUrl };

  if (altSlug) {
    const altUrl = absoluteUrl(langPath(alt, `articles/${altSlug}`));
    languages[alt] = altUrl;
    // x-default points at the DEFAULT_LANGUAGE variant when available.
    languages["x-default"] =
      lang === DEFAULT_LANGUAGE ? selfUrl : altUrl;
  }

  return { canonical: selfUrl, languages };
};

// -------------------------------------------------------------
// Internal: build OG/Twitter image objects with sane defaults.
// -------------------------------------------------------------
const buildOgImages = (image, alt) => {
  if (!image) return [];
  return [
    {
      url: absoluteUrl(image),
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
      alt: alt || site.name,
    },
  ];
};

const buildTwitter = (title, description, image) => {
  const card = {
    card: "summary_large_image",
    title,
    description,
    images: image ? [absoluteUrl(image)] : [],
  };
  if (site.twitterHandle) {
    card.site = site.twitterHandle;
    card.creator = site.twitterHandle;
  }
  return card;
};

// -------------------------------------------------------------
// Generic page metadata
// -------------------------------------------------------------
export const getLocalizedMetadata = ({
  lang,
  pageTitle,
  pageDescription,
  subPath = "",
  ogImage,
  ogImageAlt,
  type = "website",
}) => {
  const safeLang = isValidLang(lang) ? lang : DEFAULT_LANGUAGE;
  const resolvedTitle =
    pageTitle || site.defaultSeoTitleByLang[safeLang] || site.name;
  const resolvedDesc =
    pageDescription || site.defaultSeoDescriptionByLang[safeLang];
  const alternates = getAlternateLanguageLinks(safeLang, subPath);
  const image = ogImage || site.defaultOgImage;
  const altText =
    ogImageAlt || resolvedTitle || site.titleByLang[safeLang] || site.name;

  const og = {
    title: resolvedTitle,
    description: resolvedDesc,
    url: alternates.canonical,
    siteName: site.name,
    locale: ogLocale(safeLang),
    type,
    images: buildOgImages(image, altText),
  };
  // Add og:locale:alternate when the alternate exists.
  if (alternates.languages[otherLang(safeLang)]) {
    og.alternateLocale = [ogLocale(otherLang(safeLang))];
  }

  return {
    title: resolvedTitle,
    description: resolvedDesc,
    alternates,
    openGraph: og,
    twitter: buildTwitter(resolvedTitle, resolvedDesc, image),
  };
};

// -------------------------------------------------------------
// Category metadata
// -------------------------------------------------------------
export const getCategoryMetadata = (categorySlug, lang) => {
  const c = getCategory(categorySlug);
  if (!c) return getLocalizedMetadata({ lang, subPath: "" });
  return getLocalizedMetadata({
    lang,
    pageTitle: c.seoTitle[lang],
    pageDescription: c.seoDescription[lang],
    subPath: c.slug,
    type: "website",
  });
};

// -------------------------------------------------------------
// Article metadata (Facebook-friendly OG + Twitter)
// -------------------------------------------------------------
export const getArticleMetadata = (article, lang) => {
  const t = getTranslation(article, lang);
  if (!t) return getLocalizedMetadata({ lang });

  const alternates = getArticleAlternates(article, lang);
  const image = article.heroImage || site.defaultOgImage;
  const cat = getCategory(article.category);
  const title = t.seoTitle || t.title;
  const description = t.seoDescription || t.excerpt;
  const altText = t.imageAlt || t.title || site.name;

  const og = {
    title,
    description,
    url: alternates.canonical,
    siteName: site.name,
    locale: ogLocale(lang),
    type: "article",
    images: buildOgImages(image, altText),
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    section: cat ? cat.labels[lang] : undefined,
    tags: article.tags,
    authors: article.author ? [article.author] : undefined,
  };
  if (alternates.languages[otherLang(lang)]) {
    og.alternateLocale = [ogLocale(otherLang(lang))];
  }

  return {
    title,
    description,
    alternates,
    openGraph: og,
    twitter: buildTwitter(title, description, image),
    other: {
      "article:published_time": article.publishedAt,
      "article:modified_time": article.updatedAt,
      "article:section": cat ? cat.labels[lang] : "",
      "article:tag": (article.tags || []).join(","),
    },
  };
};
