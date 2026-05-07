import { isValidLang } from "@/lib/siteConfig";
import { getArticleMetadata, getLocalizedMetadata, langPath, absoluteUrl } from "@/lib/seo";
import { SEED_ARTICLES } from "@/lib/repositories/seedArticles";
import {
  hasPublishedTranslation,
  getTranslation,
  getArticleBySlug,
} from "@/lib/services/articleService";
import { getCategory } from "@/lib/categories";
import {
  buildNewsArticleJsonLd,
  buildBreadcrumbJsonLd,
  jsonLdString,
} from "@/lib/jsonld";
import ArticleResolver from "@/components/site/ArticleResolver";
import { notFound } from "next/navigation";

// We pre-render slugs only for SEED published translations.
// Admin-created/edited slugs that aren't in the seed are rendered
// on demand at runtime via the client resolver.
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

export const dynamicParams = true;

export async function generateMetadata({ params }) {
  // Server-side metadata is best-effort: it can only read the seed.
  const article = getArticleBySlug(params.lang, params.slug);
  if (!article) {
    return getLocalizedMetadata({ lang: params.lang });
  }
  return getArticleMetadata(article, params.lang);
}

export default function ArticleDetailPage({ params }) {
  const { lang, slug } = params;
  if (!isValidLang(lang)) notFound();

  // Server-side: only emit JSON-LD when we have a real, published seed article.
  // Admin-created/edited articles get rendered by the client resolver and
  // are intentionally excluded from server-rendered structured data.
  const article = getArticleBySlug(lang, slug);
  const seedHasArticle =
    article && SEED_ARTICLES.some((a) => a.id === article.id);

  let articleLd = null;
  let breadcrumbLd = null;
  if (seedHasArticle && hasPublishedTranslation(article, lang)) {
    articleLd = buildNewsArticleJsonLd(article, lang);
    const cat = getCategory(article.category);
    const t = getTranslation(article, lang);
    breadcrumbLd = buildBreadcrumbJsonLd([
      {
        name: lang === "ne" ? "गृहपृष्ठ" : "Home",
        url: langPath(lang, ""),
      },
      cat
        ? { name: cat.labels[lang], url: langPath(lang, cat.slug) }
        : null,
      { name: t.title, url: langPath(lang, `articles/${t.slug}`) },
    ].filter(Boolean));
  }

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
      {/* Don't 404 here — the client resolver will display the article
          (including admin-created/edited ones) or render a 404 view. */}
      <ArticleResolver lang={lang} slug={slug} />
    </>
  );
}
