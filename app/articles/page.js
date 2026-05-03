import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import ArticleCard from "@/components/site/ArticleCard";
import { articles, categories } from "@/lib/siteData";
import Link from "next/link";

export const metadata = {
  title: "All Articles",
  description: "Browse every article on The Political Review — politics, economy, foreign affairs and opinion.",
};

export default function ArticlesPage() {
  return (
    <div className="min-h-screen bg-navy">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-10">
          <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#C9A961]">
            The Archive
          </div>
          <h1 className="font-serif text-4xl font-bold text-zinc-50 md:text-5xl">All Articles</h1>
          <p className="mt-3 max-w-2xl text-sm text-zinc-300">
            Every report, analysis and opinion published on The Political Review. Filter by category below.
          </p>
        </div>

        <div className="mb-10 flex flex-wrap gap-2">
          <Link
            href="/articles"
            className="bg-[#C9A961] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#1a2942]"
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="bg-navy-card px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-zinc-200 hover:bg-[#2a4368] hover:text-[#C9A961]"
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
