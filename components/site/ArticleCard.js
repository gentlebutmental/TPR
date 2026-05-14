import Link from "next/link";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { getCategory } from "@/lib/categories";
import { getTranslation } from "@/lib/articles";
import { langPath } from "@/lib/seo";
import { estimateReadingTime } from "@/lib/articleBody";
import FormattedDate from "@/components/site/FormattedDate";
import RelativeTime from "@/components/site/RelativeTime";

const COPY = {
  ne: { minRead: (n) => `${n} मिनेट पाठ`, live: "लाइभ" },
  en: { minRead: (n) => `${n} min read`, live: "LIVE" },
};

// =============================================================
// ARTICLE CARD (Slice 6 — high-density refactor)
//
// Spec:
//   - 16:9 thumbnail (shadcn AspectRatio)
//   - Headline max 2 lines, ellipsis
//   - Single-line meta: "Section · X min read · Y ago"
//   - 1 px border only; on hover transitions to gold + headline gold
//   - LIVE badge for `isBreaking`: 3 px red left border + red dot + label
//
// Variants:
//   - sm  : horizontal mini-card (thumbnail beside headline). Used
//           inline (e.g. "Latest Headlines" sidebar). No meta row.
//   - md  : default — 16:9 thumbnail above stack.
//   - lg  : "secondary stories" row on homepage; same structure as md,
//           larger headline.
// =============================================================

export default function ArticleCard({ article, lang = "ne", size = "md" }) {
  const isLg = size === "lg";
  const isSm = size === "sm";
  const t = getTranslation(article, lang);
  if (!t) return null;

  const cat = getCategory(article.category);
  const catName = cat ? cat.labels[lang] : "";
  const href = langPath(lang, `articles/${t.slug}`);
  const dateOpts = { year: "numeric", month: "long", day: "numeric" };
  const c = COPY[lang] || COPY.ne;
  const minRead = estimateReadingTime(t.body, lang);
  const isLive = !!article.isBreaking;

  if (isSm) {
    return (
      <Link href={href} className="card-km group flex gap-4 p-3" data-live={isLive ? "true" : undefined}>
        <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden bg-navy-deep">
          <img
            src={article.heroImage}
            alt={t.imageAlt || t.title}
            className="card-img-zoom h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="eyebrow mb-1">{catName}</div>
          <h3
            className="line-clamp-2 font-serif text-[15px] font-semibold leading-[1.3] text-[#F3F4F6] transition-colors group-hover:text-gold-light"
          >
            {t.title}
          </h3>
          <div className="editorial-meta mt-1">
            <FormattedDate date={article.publishedAt} lang={lang} options={dateOpts} />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="card-km group flex flex-col overflow-hidden"
      data-live={isLive ? "true" : undefined}
    >
      {/* Thumbnail — enforced 16:9 */}
      <AspectRatio ratio={16 / 9} className="bg-navy-deep">
        <img
          src={article.heroImage}
          alt={t.imageAlt || t.title}
          className="card-img-zoom h-full w-full object-cover"
        />
        {/* Soft bottom gradient for headline-area legibility on long images */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/30 via-transparent to-transparent" />
      </AspectRatio>

      <div className="card-pad-tight flex flex-1 flex-col gap-2">
        {/* LIVE badge — only renders for isBreaking articles */}
        {isLive && (
          <div className="flex items-center gap-1.5">
            <span className="relative inline-flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-600 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-500">
              {c.live}
            </span>
          </div>
        )}

        {/* Headline — max 2 lines, ellipsis. Hover → gold via group-hover. */}
        <h3
          className={`line-clamp-2 text-[#F3F4F6] transition-colors group-hover:text-gold-light ${
            isLg ? "editorial-h2" : "editorial-h3"
          }`}
        >
          {t.title}
        </h3>

        {/* Single-line meta — Section · X min read · Y ago */}
        <div className="editorial-meta mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pt-1">
          {catName && (
            <>
              <span className="font-semibold text-gold">{catName}</span>
              <span aria-hidden="true" className="text-[rgba(191,155,48,0.45)]">·</span>
            </>
          )}
          <span>{c.minRead(minRead)}</span>
          <span aria-hidden="true" className="text-[rgba(191,155,48,0.45)]">·</span>
          <RelativeTime
            date={article.publishedAt}
            lang={lang}
            fallback={
              <FormattedDate
                date={article.publishedAt}
                lang={lang}
                options={dateOpts}
              />
            }
          />
        </div>
      </div>
    </Link>
  );
}
