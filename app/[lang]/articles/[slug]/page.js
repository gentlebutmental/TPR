import { isValidLang } from "@/lib/siteConfig";
import { getArticleMetadata, getLocalizedMetadata } from "@/lib/seo";
import { SEED_ARTICLES } from "@/lib/repositories/seedArticles";
import {
  hasPublishedTranslation,
  getTranslation,
  getArticleBySlug,
} from "@/lib/services/articleService";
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
  // Don't 404 here — the client resolver will display the article
  // (including admin-created/edited ones) or render a 404 view.
  return <ArticleResolver lang={lang} slug={slug} />;
}
