// =============================================================
// JSON-LD BUILDERS — schema.org structured data for AEO/SEO.
//
// Outputs plain objects that are dropped into a
// <script type="application/ld+json"> tag in the corresponding
// page/layout. Builders only emit fields with concrete values;
// "no fake data" is the rule.
//
// Production follow-up (documented in PRD §14):
//   - Replace `defaultOgImage` with an official publisher logo.
//   - Wire `dateModified` to the real CMS audit trail.
// =============================================================

import { site, DEFAULT_LANGUAGE } from "@/lib/siteConfig";
import { getCategory } from "@/lib/categories";
import { getTranslation } from "@/lib/articles";
import { absoluteUrl, langPath } from "@/lib/seo";

const inLanguage = (lang) => (lang === "ne" ? "ne-NP" : "en-US");

/**
 * Strip null/undefined/empty-array fields so we never emit fake data.
 */
const compact = (obj) => {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === null || v === undefined) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    if (typeof v === "string" && v.trim() === "") continue;
    out[k] = v;
  }
  return out;
};

// -------------------------------------------------------------
// Organization (publisher) — emitted once on every public page.
// -------------------------------------------------------------
export const buildOrganizationJsonLd = () =>
  compact({
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": absoluteUrl("/#organization"),
    name: site.name,
    alternateName: site.titleByLang[DEFAULT_LANGUAGE],
    url: absoluteUrl("/"),
    logo: compact({
      "@type": "ImageObject",
      url: absoluteUrl(site.logo.src),
      width: site.logo.width,
      height: site.logo.height,
      caption: site.logo.altByLang.en,
    }),
    sameAs: [
      site.facebookUrl,
      site.twitterUrl,
      site.youtubeUrl,
      site.instagramUrl,
    ].filter(Boolean),
    foundingDate: "2025",
    founder: site.founder
      ? { "@type": "Person", name: site.founder }
      : undefined,
    email: site.email,
    address: site.address
      ? {
          "@type": "PostalAddress",
          addressCountry: "NP",
          addressLocality: "Kathmandu",
          streetAddress: site.address.en,
        }
      : undefined,
  });

// -------------------------------------------------------------
// WebSite — emitted on the localized layout for SearchAction hint.
// -------------------------------------------------------------
export const buildWebSiteJsonLd = (lang) =>
  compact({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl(langPath(lang, "")) + "#website",
    url: absoluteUrl(langPath(lang, "")),
    name: site.name,
    inLanguage: inLanguage(lang),
    publisher: { "@id": absoluteUrl("/#organization") },
    description: site.defaultSeoDescriptionByLang[lang],
  });

// -------------------------------------------------------------
// BreadcrumbList — supply ordered crumbs [{ name, url }, ...].
// -------------------------------------------------------------
export const buildBreadcrumbJsonLd = (crumbs = []) => {
  if (!Array.isArray(crumbs) || crumbs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.url ? absoluteUrl(c.url) : undefined,
    })),
  };
};

// -------------------------------------------------------------
// CollectionPage — for category index pages.
// -------------------------------------------------------------
export const buildCollectionPageJsonLd = ({ lang, category, articles = [] }) => {
  const c = getCategory(category);
  if (!c) return null;
  const url = absoluteUrl(langPath(lang, c.slug));
  return compact({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": url + "#collection",
    url,
    name: c.seoTitle[lang],
    description: c.seoDescription[lang],
    inLanguage: inLanguage(lang),
    isPartOf: {
      "@id": absoluteUrl(langPath(lang, "")) + "#website",
    },
    hasPart: articles.slice(0, 10).map((a) => {
      const t = getTranslation(a, lang);
      return compact({
        "@type": "NewsArticle",
        headline: t?.title,
        url: t ? absoluteUrl(langPath(lang, `articles/${t.slug}`)) : undefined,
        datePublished: a.publishedAt,
      });
    }),
  });
};

// -------------------------------------------------------------
// NewsArticle — for article detail pages.
// -------------------------------------------------------------
export const buildNewsArticleJsonLd = (article, lang) => {
  if (!article) return null;
  const t = getTranslation(article, lang);
  if (!t || t.publishStatus !== "published") return null;
  const cat = getCategory(article.category);
  const url = absoluteUrl(langPath(lang, `articles/${t.slug}`));
  const heroAbs = article.heroImage
    ? absoluteUrl(article.heroImage)
    : absoluteUrl(site.defaultOgImage);

  return compact({
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": url + "#article",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: t.seoTitle || t.title,
    description: t.seoDescription || t.excerpt,
    inLanguage: inLanguage(lang),
    articleSection: cat ? cat.labels[lang] : undefined,
    keywords: Array.isArray(article.tags) && article.tags.length > 0
      ? article.tags.join(", ")
      : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    image: heroAbs
      ? [
          compact({
            "@type": "ImageObject",
            url: heroAbs,
            caption: t.imageAlt || t.title,
            width: 1200,
            height: 630,
          }),
        ]
      : undefined,
    author: article.author
      ? [{ "@type": "Person", name: article.author }]
      : undefined,
    publisher: { "@id": absoluteUrl("/#organization") },
  });
};

// -------------------------------------------------------------
// Helper: render a JSON-LD object as a stringified script payload.
// Use in JSX: <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(obj) }} />
// Strips </script> sequences defensively.
// -------------------------------------------------------------
export const jsonLdString = (obj) => {
  if (!obj) return "";
  return JSON.stringify(obj).replace(/</g, "\\u003c");
};
