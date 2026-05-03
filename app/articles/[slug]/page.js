import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import ArticleCard from "@/components/site/ArticleCard";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  articles,
  categories,
  site,
} from "@/lib/siteData";
import { Facebook, Twitter, Share2, ArrowLeft } from "lucide-react";

export async function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const article = getArticleBySlug(params.slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: [article.image],
      type: "article",
    },
  };
}

export default function ArticleDetailPage({ params }) {
  const article = getArticleBySlug(params.slug);
  if (!article) notFound();

  const category = categories.find((c) => c.slug === article.category);
  const related = articles
    .filter((a) => a.slug !== article.slug && a.category === article.category)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-navy">
      <Header />

      <article className="mx-auto max-w-4xl px-4 py-12">
        <Link
          href="/articles"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-300 hover:text-[#BF9B30]"
        >
          <ArrowLeft className="h-3 w-3" /> Back to articles
        </Link>

        <div className="mb-3">
          {category && (
            <Link
              href={`/category/${category.slug}`}
              className="inline-block bg-[#BF9B30] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0B1120]"
            >
              {category.name}
            </Link>
          )}
        </div>

        <h1 className="font-serif text-4xl font-bold leading-tight text-zinc-50 md:text-5xl">
          {article.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-zinc-300">
          <span className="font-semibold text-zinc-100">{article.author}</span>
          <span className="text-zinc-500">•</span>
          <span>{article.date}</span>
          <span className="text-zinc-500">•</span>
          <span>{article.readTime}</span>
        </div>

        <div className="mt-8 aspect-[16/9] w-full overflow-hidden bg-[#080D18]">
          <img
            src={article.image}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        </div>

        <p className="mt-8 font-serif text-xl leading-relaxed text-zinc-200 md:text-2xl">
          {article.excerpt}
        </p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-zinc-200 md:text-lg">
          {(article.body || []).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {/* Share */}
        <div className="mt-12 flex items-center gap-3 border-y border-[rgba(191,155,48,0.22)] py-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#BF9B30]">
            Share
          </span>
          <a href={site.facebookUrl} className="flex items-center gap-1.5 bg-[#1877F2] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1466d3]">
            <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} /> Facebook
          </a>
          <a href={site.twitterUrl} className="flex items-center gap-1.5 bg-navy-card px-3 py-2 text-xs font-semibold text-zinc-100 hover:bg-[#1a2435]">
            <Twitter className="h-3.5 w-3.5" /> X
          </a>
          <button className="flex items-center gap-1.5 bg-navy-card px-3 py-2 text-xs font-semibold text-zinc-100 hover:bg-[#1a2435]">
            <Share2 className="h-3.5 w-3.5" /> Copy link
          </button>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="mb-6 border-b border-[rgba(191,155,48,0.22)] pb-3 font-serif text-2xl font-bold text-zinc-50 md:text-3xl">
            More in {category?.name}
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
