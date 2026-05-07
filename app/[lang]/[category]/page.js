import { notFound } from "next/navigation";
import Link from "next/link";
import ArticleCard from "@/components/site/ArticleCard";
import { CATEGORIES, getCategory, VALID_CATEGORY_SLUGS } from "@/lib/categories";
import { getArticlesByCategory } from "@/lib/articles";
import { getCategoryMetadata, langPath } from "@/lib/seo";
import { LANGUAGES, isValidLang } from "@/lib/siteConfig";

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
  const c = getCategory(category);
  if (!c) notFound();

  const articles = getArticlesByCategory(lang, category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-10">
        <div className="eyebrow mb-2">{lang === "ne" ? "खण्ड" : "Category"}</div>
        <h1 className="font-serif text-4xl font-bold text-[#F3F4F6] md:text-5xl">
          {c.labels[lang]}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-secondary md:text-base">
          {c.seoDescription[lang]}
        </p>
      </div>

      <div className="mb-10 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = cat.slug === c.slug;
          return (
            <Link
              key={cat.slug}
              href={langPath(lang, cat.slug)}
              className={`border px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] transition-colors ${
                active
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-gold-soft bg-navy-card text-secondary hover:border-gold hover:text-gold"
              }`}
            >
              {cat.labels[lang]}
            </Link>
          );
        })}
      </div>

      {articles.length === 0 ? (
        <div className="border border-gold-soft bg-navy-card p-10 text-center text-secondary">
          {lang === "ne"
            ? "यस खण्डमा हाल कुनै समाचार प्रकाशित भएको छैन। केही समयपछि पुन: हेर्नुहोस्।"
            : "No articles have been published in this section yet. Please check back soon."}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
