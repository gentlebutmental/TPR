// =============================================================
// SEO / OG HELPERS — language-aware metadata builders.
// Designed for Next.js App Router `generateMetadata` functions.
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

// -------------------------------------------------------------
// Alternate language links (hreflang)
//
// Used for simple static pages. Returns { canonical, languages: {...} }
// -------------------------------------------------------------
export const getAlternateLanguageLinks = (lang, subPath = "") => {
  if (!isValidLang(lang)) lang = DEFAULT_LANGUAGE;
  const alt = otherLang(lang);
  const canPath = langPath(lang, subPath);
  const languages = {};

  // Always include self
  languages[lang] = absoluteUrl(canPath);

  // Include the alternate only if it's a known/switchable path.
  if (SWITCHABLE_STATIC_PATHS.has(subPath.replace(/^\//, ""))) {
    languages[alt] = absoluteUrl(langPath(alt, subPath));
    languages["x-default"] = absoluteUrl(langPath(DEFAULT_LANGUAGE, subPath));
  }
  return {
    canonical: absoluteUrl(canPath),
    languages,
  };
};

// -------------------------------------------------------------
// Article alternates
// -------------------------------------------------------------
export const getArticleAlternates = (article, lang) => {
  const alt = otherLang(lang);
  const selfT = getTranslation(article, lang);
  const altSlug = getAlternateSlug(article, alt);

  const selfUrl = selfT
    ? absoluteUrl(langPath(lang, `articles/${selfT.slug}`))
    : absoluteUrl(langPath(lang, ""));

  const languages = { [lang]: selfUrl };
  if (altSlug) {
    languages[alt] = absoluteUrl(langPath(alt, `articles/${altSlug}`));
    languages["x-default"] = absoluteUrl(
      langPath(DEFAULT_LANGUAGE, `articles/${
        lang === DEFAULT_LANGUAGE ? selfT.slug : altSlug
      }`)
    );
  }

  return { canonical: selfUrl, languages };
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
  type = "website",
}) => {
  const resolvedTitle =
    pageTitle || site.defaultSeoTitleByLang[lang] || site.name;
  const resolvedDesc =
    pageDescription || site.defaultSeoDescriptionByLang[lang];
  const alternates = getAlternateLanguageLinks(lang, subPath);
  const image = ogImage || site.defaultOgImage;

  return {
    title: resolvedTitle,
    description: resolvedDesc,
    alternates,
    openGraph: {
      title: resolvedTitle,
      description: resolvedDesc,
      url: alternates.canonical,
      siteName: site.name,
      locale: lang === "ne" ? "ne_NP" : "en_US",
      type,
      images: image ? [{ url: absoluteUrl(image) }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDesc,
      images: image ? [absoluteUrl(image)] : [],
    },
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
// Article metadata (full Facebook-friendly OG)
// -------------------------------------------------------------
export const getArticleMetadata = (article, lang) => {
  const t = getTranslation(article, lang);
  if (!t) return getLocalizedMetadata({ lang });

  const alternates = getArticleAlternates(article, lang);
  const image = article.heroImage || site.defaultOgImage;
  const cat = getCategory(article.category);

  return {
    title: t.seoTitle || t.title,
    description: t.seoDescription || t.excerpt,
    alternates,
    openGraph: {
      title: t.seoTitle || t.title,
      description: t.seoDescription || t.excerpt,
      url: alternates.canonical,
      siteName: site.name,
      locale: lang === "ne" ? "ne_NP" : "en_US",
      type: "article",
      images: image ? [{ url: absoluteUrl(image), alt: t.imageAlt || t.title }] : [],
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      section: cat ? cat.labels[lang] : undefined,
      tags: article.tags,
      authors: [article.author],
    },
    twitter: {
      card: "summary_large_image",
      title: t.seoTitle || t.title,
      description: t.seoDescription || t.excerpt,
      images: image ? [absoluteUrl(image)] : [],
    },
    other: {
      "article:published_time": article.publishedAt,
      "article:modified_time": article.updatedAt,
      "article:section": cat ? cat.labels[lang] : "",
      "article:tag": (article.tags || []).join(","),
    },
  };
};
