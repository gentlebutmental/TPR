// =============================================================
// ARTICLE VIEW — server-renderable.
//
// Pure (no hooks, no 'use client'). This is the canonical article
// detail view used in server-rendered HTML for crawlers.
//
// FormattedDate is a client component but renders inside this
// server tree — Next.js stitches it via the React server-component
// boundary; the surrounding HTML is fully crawlable.
// =============================================================

import Link from "next/link";
import { Facebook, Twitter, Share2, ArrowLeft } from "lucide-react";
import ArticleCard from "@/components/site/ArticleCard";
import FormattedDate from "@/components/site/FormattedDate";
import ArticleToc from "@/components/site/ArticleToc";
import { parseArticleBody } from "@/lib/articleBody";
import { getCategory } from "@/lib/categories";
import { langPath } from "@/lib/seo";
import { otherLang, site } from "@/lib/siteConfig";
import {
  getTranslation,
  listPublishedByCategory,
} from "@/lib/services/articleService";

const COPY = {
  ne: {
    back: "सबै समाचारमा फर्कनुहोस्",
    share: "सेयर गर्नुहोस्",
    moreFrom: (cat) => `${cat || ""}बाट थप`,
    altNotice: "यो लेख अङ्ग्रेजीमा पनि उपलब्ध छ —",
    readAlt: "अङ्ग्रेजीमा पढ्नुहोस्",
    fbCaption: "फेसबुक क्याप्सन",
    copyLink: "लिंक कपी",
    previewBanner: "पूर्वावलोकन मोड — यो सामग्री अजाइ सार्वजनिक गरिएको छैन",
  },
  en: {
    back: "Back to latest",
    share: "Share",
    moreFrom: (cat) => `More in ${cat || ""}`,
    altNotice: "This article is also available in Nepali —",
    readAlt: "Read in Nepali",
    fbCaption: "Facebook caption",
    copyLink: "Copy link",
    previewBanner: "Preview Mode — this content is not yet public",
  },
};

export default function ArticleView({ article, lang, isPreview = false }) {
  if (!article) return null;
  const t = getTranslation(article, lang);
  if (!t) return null;

  const cat = getCategory(article.category);
  const altLang = otherLang(lang);
  const altT = getTranslation(article, altLang);
  const altAvailable = altT && altT.publishStatus === "published";
  const related = listPublishedByCategory(lang, article.category)
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  const c = COPY[lang] || COPY.ne;
  const dateOpts = { year: "numeric", month: "long", day: "numeric" };

  // Parse body — promotes `## ` prefix to <h2>, counts words,
  // builds TOC items, decides whether the TOC should render at all.
  const { nodes: bodyNodes, toc, hasToc } = parseArticleBody(t.body, { lang });

  return (
    <>
      {isPreview && (
        <div className="bg-amber-500">
          <div className="mx-auto max-w-7xl px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.2em] text-zinc-900">
            {c.previewBanner}
          </div>
        </div>
      )}

      <div
        className={
          hasToc
            ? "mx-auto max-w-[1280px] px-4 py-12 lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12"
            : "mx-auto max-w-4xl px-4 py-12"
        }
      >
        <article className={hasToc ? "min-w-0 lg:max-w-3xl" : ""}>
          <Link
            href={langPath(lang, "")}
            className="mb-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold"
          >
            <ArrowLeft className="h-3 w-3" /> {c.back}
          </Link>

          {cat && (
            <div className="mb-4">
              <Link
                href={langPath(lang, cat.slug)}
                className="inline-block border border-gold bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold"
              >
                {cat.labels[lang]}
              </Link>
            </div>
          )}

          <h1 className="editorial-h1 text-[#F3F4F6]">
            {t.title}
          </h1>

          <div className="editorial-meta mt-5 flex flex-wrap items-center gap-3">
            {article.author && (
              <>
                <span className="font-semibold text-[#F3F4F6]">
                  {article.author}
                </span>
                <span className="text-muted-km">•</span>
              </>
            )}
            <span>
              <FormattedDate
                date={article.publishedAt}
                lang={lang}
                options={dateOpts}
              />
            </span>
            {article.updatedAt && article.updatedAt !== article.publishedAt && (
              <>
                <span className="text-muted-km">•</span>
                <span className="text-muted-km">
                  {lang === "ne" ? "अद्यावधिक: " : "Updated: "}
                  <FormattedDate
                    date={article.updatedAt}
                    lang={lang}
                    options={dateOpts}
                  />
                </span>
              </>
            )}
          </div>

          {altAvailable && (
            <div className="mt-6 border border-gold-soft bg-navy-card px-4 py-3 text-xs text-secondary">
              {c.altNotice}{" "}
              <Link
                href={langPath(altLang, `articles/${altT.slug}`)}
                className="font-semibold text-gold hover:text-gold-light"
              >
                {c.readAlt}
              </Link>
            </div>
          )}

          <div className="mt-8 aspect-[16/9] w-full overflow-hidden bg-navy-deep">
            <img
              src={article.heroImage}
              alt={t.imageAlt || t.title}
              className="h-full w-full object-cover"
            />
          </div>

          {t.excerpt && (
            <p className="mt-8 font-serif text-xl leading-relaxed text-[#F3F4F6] md:text-2xl">
              {t.excerpt}
            </p>
          )}

          {/* Mobile TOC — collapsible, just before the body. */}
          {hasToc && (
            <ArticleToc items={toc} lang={lang} variant="mobile" />
          )}

          <div className="mt-8 space-y-6 text-base leading-relaxed text-[#F3F4F6] md:text-lg">
            {bodyNodes.map((n, i) =>
              n.type === "h2" ? (
                <h2
                  key={`h2-${i}`}
                  id={n.id}
                  className="editorial-h2 scroll-mt-24 pt-2 text-[#F3F4F6]"
                >
                  {n.text}
                </h2>
              ) : (
                <p key={`p-${i}`}>{n.text}</p>
              )
            )}
          </div>

          {Array.isArray(article.tags) && article.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-gold-soft bg-navy-card px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-12 border-y border-gold-soft py-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow">{c.share}</span>
              <a
                href={site.facebookUrl}
                className="flex items-center gap-1.5 bg-[#1877F2] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1466d3]"
              >
                <Facebook
                  className="h-3.5 w-3.5"
                  fill="currentColor"
                  strokeWidth={0}
                />{" "}
                Facebook
              </a>
              <a
                href={site.twitterUrl}
                className="flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-gold"
              >
                <Twitter className="h-3.5 w-3.5" /> X
              </a>
              <span className="flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-2 text-xs font-semibold text-[#F3F4F6]">
                <Share2 className="h-3.5 w-3.5" /> {c.copyLink}
              </span>
            </div>

            {t.facebookCaption && (
              <div className="mt-4 border-l-2 border-[#1877F2] bg-navy-deep p-4">
                <div className="eyebrow mb-2 flex items-center gap-2">
                  <Facebook
                    className="h-3 w-3 text-[#1877F2]"
                    fill="currentColor"
                    strokeWidth={0}
                  />
                  {c.fbCaption}
                </div>
                <p className="text-sm leading-relaxed text-[#F3F4F6]">
                  {t.facebookCaption}
                </p>
                {t.facebookHashtags?.length > 0 && (
                  <p className="mt-2 text-xs text-gold">
                    {t.facebookHashtags.join("  ")}
                  </p>
                )}
              </div>
            )}
          </div>
        </article>

        {/* Desktop sticky TOC — sits in the second grid column. */}
        {hasToc && (
          <ArticleToc items={toc} lang={lang} variant="desktop" />
        )}
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="editorial-h2 mb-6 border-b border-gold-soft pb-3 text-[#F3F4F6]">
            {c.moreFrom(cat ? cat.labels[lang] : "")}
          </h2>
          <div className="editorial-grid md:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
