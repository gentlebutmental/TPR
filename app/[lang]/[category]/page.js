import { notFound } from "next/navigation";
import { getCategory, VALID_CATEGORY_SLUGS } from "@/lib/categories";
import { getCategoryMetadata } from "@/lib/seo";
import { LANGUAGES, isValidLang } from "@/lib/siteConfig";
import { listPublishedByCategory } from "@/lib/services/articleService";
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
  if (!getCategory(category)) notFound();

  const initial = {
    publishedByLang: {
      [lang]: listPublishedByCategory(lang, category),
    },
  };

  return <CategoryContent lang={lang} category={category} initial={initial} />;
}
