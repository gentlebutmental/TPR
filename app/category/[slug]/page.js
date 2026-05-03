import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import ArticleCard from "@/components/site/ArticleCard";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCategoryBySlug,
  getArticlesByCategory,
  categories,
} from "@/lib/siteData";

export async function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const category = getCategoryBySlug(params.slug);
  if (!category) return { title: "Category" };
  return {
    title: `${category.name} — The Political Review`,
    description: category.description,
  };
}

export default function CategoryPage({ params }) {
  const category = getCategoryBySlug(params.slug);
  if (!category) notFound();
  const list = getArticlesByCategory(params.slug);

  return (
    <div className="min-h-screen bg-navy">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-10">
          <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#BF9B30]">
            Category
          </div>
          <h1 className="font-serif text-4xl font-bold text-zinc-50 md:text-5xl">
            {category.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300">
            {category.description}
          </p>
        </div>

        <div className="mb-10 flex flex-wrap gap-2">
          <Link href="/articles" className="bg-navy-card px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-zinc-200 hover:bg-[#1a2435]">
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] ${
                c.slug === category.slug
                  ? "bg-[#BF9B30] text-[#0B1120]"
                  : "bg-navy-card text-zinc-200 hover:bg-[#1a2435]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="bg-navy-card p-10 text-center text-zinc-300">
            No articles published in this category yet. Check back soon.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
