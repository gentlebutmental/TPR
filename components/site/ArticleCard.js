import Link from "next/link";
import { getCategory } from "@/lib/categories";
import { getTranslation } from "@/lib/articles";
import { langPath } from "@/lib/seo";
import FormattedDate from "@/components/site/FormattedDate";

export default function ArticleCard({ article, lang = "ne", size = "md" }) {
  const t = getTranslation(article, lang);
  if (!t) return null; // Don't render if translation missing

  const cat = getCategory(article.category);
  const isLg = size === "lg";
  const isSm = size === "sm";
  const href = langPath(lang, `articles/${t.slug}`);
  const catName = cat?.labels[lang] || article.category;

  const dateOpts = { year: "numeric", month: "short", day: "numeric" };

  if (isSm) {
    return (
      <Link href={href} className="card-km group flex gap-4 p-3">
        <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden bg-navy-deep">
          <img src={article.heroImage} alt={t.imageAlt || t.title} className="card-img-zoom h-full w-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="eyebrow mb-1">{catName}</div>
          <h3 className="font-serif text-base font-semibold leading-snug text-[#F3F4F6] group-hover:text-gold-light">{t.title}</h3>
          <div className="mt-1 text-[11px] text-muted-km">
            <FormattedDate date={article.publishedAt} lang={lang} options={dateOpts} />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={href} className="card-km group flex flex-col overflow-hidden">
      <div className={`relative w-full overflow-hidden bg-navy-deep ${isLg ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
        <img src={article.heroImage} alt={t.imageAlt || t.title} className="card-img-zoom h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/40 via-transparent to-transparent" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="eyebrow">{catName}</div>
        <h3 className={`font-serif font-bold leading-tight text-[#F3F4F6] group-hover:text-gold-light ${isLg ? "text-2xl md:text-[28px]" : "text-xl"}`}>
          {t.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-secondary">{t.excerpt}</p>
        <div className="mt-auto flex items-center gap-2 pt-2 text-[11px] text-muted-km">
          <FormattedDate date={article.publishedAt} lang={lang} options={dateOpts} />
          <span className="text-[rgba(191,155,48,0.4)]">•</span>
          <span>{article.author}</span>
        </div>
      </div>
    </Link>
  );
}
