import { notFound } from "next/navigation";
import { getCategory, VALID_CATEGORY_SLUGS } from "@/lib/categories";
import { getCategoryMetadata, langPath } from "@/lib/seo";
import { LANGUAGES, isValidLang } from "@/lib/siteConfig";
import { listPublishedByCategory } from "@/lib/services/articleService";
import {
  buildCollectionPageJsonLd,
  buildBreadcrumbJsonLd,
  jsonLdString,
} from "@/lib/jsonld";
import CategoryContent from "@/components/site/CategoryContent";

export function generateStaticParams() {
  const params = [];
  for (const { code } of LANGUAGES) {
    for (const slug of VALID_CATEGORY_SLUGS) {
      params.push({ lang: code, category: slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }) {
  return getCategoryMetadata(params.category, params.lang);
}

export default function CategoryPage({ params }) {
  const { lang, category } = params;
  if (!isValidLang(lang)) notFound();
  const cat = getCategory(category);
  if (!cat) notFound();

  // Seed-only articles for this category (server snapshot — SEO-safe).
  const articles = listPublishedByCategory(lang, category);

  const collectionLd = buildCollectionPageJsonLd({
    lang,
    category,
    articles,
  });
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: lang === "ne" ? "गृहपृष्ठ" : "Home", url: langPath(lang, "") },
    { name: cat.labels[lang], url: langPath(lang, cat.slug) },
  ]);

  const initial = {
    publishedByLang: { [lang]: articles },
  };

  return (
    <>
      {collectionLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(collectionLd) }}
        />
      )}
      {breadcrumbLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbLd) }}
        />
      )}
      <CategoryContent lang={lang} category={category} initial={initial} />
    </>
  );
}
