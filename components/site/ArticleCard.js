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
        className="card-km group flex gap-4 p-3"
      >
        <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden bg-navy-deep">
          <img
            src={article.image}
            alt={article.title}
            className="card-img-zoom h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="eyebrow mb-1">{getCategoryName(article.category)}</div>
          <h3 className="font-serif text-base font-semibold leading-snug text-[#F3F4F6] transition-colors group-hover:text-gold-light">
            {article.title}
          </h3>
          <div className="mt-1 text-[11px] text-muted-km">{article.date}</div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/articles/${article.slug}`}
      className="card-km group flex flex-col overflow-hidden"
    >
      <div className={`relative w-full overflow-hidden bg-navy-deep ${isLg ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
        <img
          src={article.image}
          alt={article.title}
          className="card-img-zoom h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/40 via-transparent to-transparent" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="eyebrow">{getCategoryName(article.category)}</div>
        <h3 className={`font-serif font-bold leading-tight text-[#F3F4F6] transition-colors group-hover:text-gold-light ${isLg ? "text-2xl md:text-[28px]" : "text-xl"}`}>
          {article.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-secondary">
          {article.excerpt}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-2 text-[11px] text-muted-km">
          <span>{article.date}</span>
          <span className="text-[rgba(191,155,48,0.4)]">•</span>
          <span>{article.readTime}</span>
        </div>
      </div>
    </Link>
  );
}
