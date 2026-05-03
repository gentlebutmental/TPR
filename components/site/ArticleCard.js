import Link from "next/link";
import { categories } from "@/lib/siteData";

const getCategoryName = (slug) =>
  categories.find((c) => c.slug === slug)?.name || slug;

export default function ArticleCard({ article, size = "md" }) {
  const isLg = size === "lg";
  const isSm = size === "sm";

  if (isSm) {
    return (
      <Link
        href={`/articles/${article.slug}`}
        className="group flex gap-4 bg-navy-card p-3 transition-colors hover:bg-[#2a4368]"
      >
        <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden bg-[#142035]">
          <img
            src={article.image}
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C9A961]">
            {getCategoryName(article.category)}
          </div>
          <h3 className="font-serif text-base font-semibold leading-snug text-zinc-50 group-hover:text-[#C9A961]">
            {article.title}
          </h3>
          <div className="mt-1 text-[11px] text-zinc-400">{article.date}</div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex flex-col overflow-hidden bg-navy-card transition-colors hover:bg-[#2a4368]"
    >
      <div className={`relative w-full overflow-hidden bg-[#142035] ${isLg ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
        <img
          src={article.image}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C9A961]">
          {getCategoryName(article.category)}
        </div>
        <h3 className={`font-serif font-bold leading-tight text-zinc-50 group-hover:text-[#C9A961] ${isLg ? "text-2xl md:text-3xl" : "text-xl"}`}>
          {article.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-zinc-400">
          {article.excerpt}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-2 text-[11px] text-zinc-400">
          <span>{article.date}</span>
          <span className="text-zinc-600">•</span>
          <span>{article.readTime}</span>
        </div>
      </div>
    </Link>
  );
}
