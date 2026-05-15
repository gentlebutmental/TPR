import { notFound } from "next/navigation";
import { isValidLang } from "@/lib/siteConfig";
import {
  getArticleMetadata,
  getLocalizedMetadata,
  langPath,
} from "@/lib/seo";
import { SEED_ARTICLES } from "@/lib/repositories/seedArticles";
import {
  hasPublishedTranslation,
  getTranslation,
} from "@/lib/services/articleService";
import { getCategory } from "@/lib/categories";
import {
  buildNewsArticleJsonLd,
  buildBreadcrumbJsonLd,
  jsonLdString,
} from "@/lib/jsonld";
import ArticleView from "@/components/site/ArticleView";
import ArticleResolver from "@/components/site/ArticleResolver";

// -------------------------------------------------------------
// Static params: every SEED translation that's published.
// -------------------------------------------------------------
export function generateStaticParams() {
  const params = [];
  for (const a of SEED_ARTICLES) {
    for (const lang of ["ne", "en"]) {
      if (hasPublishedTranslation(a, lang)) {
        params.push({ lang, slug: getTranslation(a, lang).slug });
      }
    }
  }
  return params;
}

// Allow on-demand rendering for slugs not in generateStaticParams
// (e.g. admin-created articles living in localStorage).
export const dynamicParams = true;

// Find the seed article whose translation in `lang` matches the slug.
const findSeedArticle = (lang, slug) => {
  for (const a of SEED_ARTICLES) {
    const t = getTranslation(a, lang);
    if (t && t.slug === slug) return a;
  }
  return null;
};

// Returns true if ANY seed article has this slug as its translation
// in ANY language. Used to detect "wrong-language" URLs:
// e.g. /en/<NE-only-slug> — the slug exists in the seed but not in
// the requested language, so we must return 404 (not a soft client view).
const slugExistsInOtherLang = (lang, slug) => {
  for (const a of SEED_ARTICLES) {
    for (const l of ["ne", "en"]) {
      if (l === lang) continue;
      const t = getTranslation(a, l);
      if (t && t.slug === slug) return true;
    }
  }
  return false;
};

// -------------------------------------------------------------
// Metadata (server-side, seed-driven). Localised, with hreflang
// only for published translations.
// -------------------------------------------------------------
export async function generateMetadata({ params }) {
  const article = findSeedArticle(params.lang, params.slug);
  if (!article) return getLocalizedMetadata({ lang: params.lang });
  return getArticleMetadata(article, params.lang);
}

// -------------------------------------------------------------
// Page (SERVER component).
//
// Decision tree:
//   1. Invalid language → 404.
//   2. Seed has this slug + lang AND translation is published
//      → server-render <ArticleView> + JSON-LD. Crawlers see the body.
//   3. Seed has this slug + lang BUT translation is in draft
//      → preview=1: render via resolver; otherwise 404 (real HTTP 404).
//   4. Slug not in seed for this lang
//      → fall back to client resolver so admin-overlay articles can
//        still render in the editor's browser. Crawlers won't see body
//        for these (intentional — they're not in the public sitemap).
// -------------------------------------------------------------
export default function ArticleDetailPage({ params, searchParams }) {
  const { lang, slug } = params;
  if (!isValidLang(lang)) notFound();

  const isPreview = searchParams?.preview === "1";
  const seedArticle = findSeedArticle(lang, slug);

  // Case 2 — server-render published seed article.
  if (seedArticle && hasPublishedTranslation(seedArticle, lang)) {
    const t = getTranslation(seedArticle, lang);
    const cat = getCategory(seedArticle.category);
    const articleLd = buildNewsArticleJsonLd(seedArticle, lang);
    const breadcrumbLd = buildBreadcrumbJsonLd(
      [
        {
          name: lang === "ne" ? "गृहपृष्ठ" : "Home",
          url: langPath(lang, ""),
        },
        cat
          ? { name: cat.labels[lang], url: langPath(lang, cat.slug) }
          : null,
        { name: t.title, url: langPath(lang, `articles/${t.slug}`) },
      ].filter(Boolean)
    );

    return (
      <>
        {articleLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdString(articleLd) }}
          />
        )}
        {breadcrumbLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbLd) }}
          />
        )}
        <ArticleView article={seedArticle} lang={lang} isPreview={isPreview} />
      </>
    );
  }

  // Case 3 — seed has it but draft in this lang.
  if (seedArticle && !hasPublishedTranslation(seedArticle, lang)) {
    if (!isPreview) notFound();
    // Preview mode: let resolver render with bypass.
    return <ArticleResolver lang={lang} slug={slug} />;
  }

  // Case 4 — slug not in seed for this lang.
  // Sub-case 4a: the slug exists in the seed for the OTHER language
  // (e.g. /en/<NE-only-slug>). This is a "wrong language" URL and
  // must return 404 — there is no published article at this URL.
  if (slugExistsInOtherLang(lang, slug)) {
    notFound();
  }

  // Sub-case 4b: slug is unknown to the seed. It might be an
  // admin-overlay-only article (created/edited in the editor's
  // browser localStorage). Defer to the client resolver.
  return <ArticleResolver lang={lang} slug={slug} />;
}
