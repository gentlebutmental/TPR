'use client';

import Link from 'next/link';
import { Facebook, Twitter, Share2, ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import ArticleCard from '@/components/site/ArticleCard';
import FormattedDate from '@/components/site/FormattedDate';
import { getCategory } from '@/lib/categories';
import { langPath } from '@/lib/seo';
import { otherLang, site } from '@/lib/siteConfig';
import {
  getArticleBySlug,
  getTranslation,
  hasPublishedTranslation,
  listPublishedByCategory,
  subscribeToArticles,
} from '@/lib/services/articleService';
import { useSearchParams } from 'next/navigation';

function ArticleView({ article, lang, isPreview }) {
  const t = getTranslation(article, lang);
  const cat = getCategory(article.category);
  const altLang = otherLang(lang);
  const altT = getTranslation(article, altLang);
  const altAvailable = altT && altT.publishStatus === 'published';
  const related = listPublishedByCategory(lang, article.category)
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  const copy =
    lang === 'ne'
      ? { back: 'सबै समाचारमा फर्कनुहोस्', share: 'सेयर गर्नुहोस्', more: `${cat?.labels.ne || ''}बाट थप`, altNotice: 'यो लेख अङ्ग्रेजीमा पनि उपलब्ध छ —', readAlt: 'अङ्ग्रेजीमा पढ्नुहोस्' }
      : { back: 'Back to latest', share: 'Share', more: `More in ${cat?.labels.en || ''}`, altNotice: 'This article is also available in Nepali —', readAlt: 'Read in Nepali' };

  return (
    <>
      {isPreview && (
        <div className="bg-amber-500">
          <div className="mx-auto max-w-7xl px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.2em] text-zinc-900">
            {lang === 'ne' ? 'पूर्वावलोकन मोड — यो सामग्री अजाइ सार्वजनिक गरिएको छैन' : 'Preview Mode — this content is not yet public'}
          </div>
        </div>
      )}
      <article className="mx-auto max-w-4xl px-4 py-12">
        <Link href={langPath(lang, '')} className="mb-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold">
          <ArrowLeft className="h-3 w-3" /> {copy.back}
        </Link>

        {cat && (
          <div className="mb-4">
            <Link href={langPath(lang, cat.slug)} className="inline-block border border-gold bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
              {cat.labels[lang]}
            </Link>
          </div>
        )}

        <h1 className="font-serif text-3xl font-bold leading-[1.15] text-[#F3F4F6] md:text-5xl">
          {t.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-secondary">
          <span className="font-semibold text-[#F3F4F6]">{article.author}</span>
          <span className="text-muted-km">•</span>
          <span>
            <FormattedDate
              date={article.publishedAt}
              lang={lang}
              options={{ year: 'numeric', month: 'long', day: 'numeric' }}
            />
          </span>
        </div>

        {altAvailable && (
          <div className="mt-6 border border-gold-soft bg-navy-card px-4 py-3 text-xs text-secondary">
            {copy.altNotice}{' '}
            <Link href={langPath(altLang, `articles/${altT.slug}`)} className="font-semibold text-gold hover:text-gold-light">
              {copy.readAlt}
            </Link>
          </div>
        )}

        <div className="mt-8 aspect-[16/9] w-full overflow-hidden bg-navy-deep">
          <img src={article.heroImage} alt={t.imageAlt || t.title} className="h-full w-full object-cover" />
        </div>

        {t.excerpt && (
          <p className="mt-8 font-serif text-xl leading-relaxed text-[#F3F4F6] md:text-2xl">
            {t.excerpt}
          </p>
        )}

        <div className="mt-8 space-y-6 text-base leading-relaxed text-[#F3F4F6] md:text-lg">
          {(t.body || []).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="mt-12 border-y border-gold-soft py-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow">{copy.share}</span>
            <a href={site.facebookUrl} className="flex items-center gap-1.5 bg-[#1877F2] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1466d3]">
              <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} /> Facebook
            </a>
            <a href={site.twitterUrl} className="flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-gold">
              <Twitter className="h-3.5 w-3.5" /> X
            </a>
            <button type="button" className="flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-gold">
              <Share2 className="h-3.5 w-3.5" /> {lang === 'ne' ? 'लिंक कपी' : 'Copy link'}
            </button>
          </div>

          {t.facebookCaption && (
            <div className="mt-4 border-l-2 border-[#1877F2] bg-navy-deep p-4">
              <div className="eyebrow mb-2 flex items-center gap-2">
                <Facebook className="h-3 w-3 text-[#1877F2]" fill="currentColor" strokeWidth={0} />
                {lang === 'ne' ? 'फेसबुक क्याप्सन' : 'Facebook caption'}
              </div>
              <p className="text-sm leading-relaxed text-[#F3F4F6]">{t.facebookCaption}</p>
              {t.facebookHashtags?.length > 0 && (
                <p className="mt-2 text-xs text-gold">{t.facebookHashtags.join('  ')}</p>
              )}
            </div>
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="mb-6 border-b border-gold-soft pb-3 font-serif text-2xl font-bold text-[#F3F4F6] md:text-3xl">
            {copy.more}
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function ArticleResolver({ lang, slug }) {
  const sp = useSearchParams();
  const isPreview = sp?.get('preview') === '1';
  const [, setTick] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const unsub = subscribeToArticles(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  if (!hydrated) {
    // First paint: matches server-rendered "not found" state.
    return null;
  }

  const article = getArticleBySlug(lang, slug);
  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="eyebrow mb-3">404</div>
        <h1 className="font-serif text-3xl font-bold text-[#F3F4F6] md:text-4xl">
          {lang === 'ne' ? 'लेख भेटिएन' : 'Article not found'}
        </h1>
        <p className="mt-3 text-secondary">
          {lang === 'ne'
            ? 'यो URL सञ्चालनमा छैन वा लेख सार्वजनिक गरिएको छैन।'
            : "This URL doesn't match any published article."}
        </p>
        <Link href={langPath(lang, '')} className="btn-ghost-gold mt-6 inline-flex items-center gap-2 px-5 py-3 text-xs">
          <ArrowLeft className="h-3 w-3" /> {lang === 'ne' ? 'गृहपृष्ठमा जानुहोस्' : 'Go to homepage'}
        </Link>
      </div>
    );
  }

  // Visibility check: only published in this language unless ?preview=1
  if (!isPreview && !hasPublishedTranslation(article, lang)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="eyebrow mb-3">404</div>
        <h1 className="font-serif text-3xl font-bold text-[#F3F4F6] md:text-4xl">
          {lang === 'ne' ? 'लेख भेटिएन' : 'Article not found'}
        </h1>
        <Link href={langPath(lang, '')} className="btn-ghost-gold mt-6 inline-flex items-center gap-2 px-5 py-3 text-xs">
          <ArrowLeft className="h-3 w-3" /> {lang === 'ne' ? 'गृहपृष्ठमा' : 'Home'}
        </Link>
      </div>
    );
  }

  return <ArticleView article={article} lang={lang} isPreview={isPreview} />;
}
