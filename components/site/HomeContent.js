'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Flame, ArrowRight, Facebook } from 'lucide-react';
import ArticleCard from '@/components/site/ArticleCard';
import FormattedDate from '@/components/site/FormattedDate';
import { getCategory } from '@/lib/categories';
import { langPath } from '@/lib/seo';
import { site } from '@/lib/siteConfig';
import { getTranslation } from '@/lib/services/articleService';
import {
  getHomepageConfig,
  resolveHomepage,
  subscribeToHomepage,
  SECTION_LABELS,
} from '@/lib/services/homepageService';

const L = {
  ne: {
    breaking: 'ब्रेकिङ',
    viewAll: 'सबै हेर्नुहोस्',
    followFb: 'फेसबुकमा फलो गर्नुहोस्',
    newsletterHeading: 'नेपाली राजनीतिको गहिरो विश्लेषण — हप्तामा एक पटक',
    newsletterBody:
      'फेसबुकमा दैनिक ब्रेकडाउन र लाइभ डिबेटका लागि फलो गर्नुहोस्, वा हप्ताको संक्षिप्त तीन मुख्य समाचार इमेलमा पाउन सब्स्क्राइब गर्नुहोस्।',
    subscribe: 'सब्स्क्राइब',
    yourEmail: 'तपाईंको इमेल',
    editorsDeskCta: 'सम्पादकीय डेस्क',
    editorsDeskHeading: (founder) =>
      `${founder} — सम्पादकीय आवाज, कभरेज प्राथमिकता र फेसबुक समुदायको परिचय।`,
    editorsDeskBody:
      'स्वतन्त्र, गहिरो र पाठक-केन्द्रित नेपाली राजनीतिक पत्रकारिताको पछाडिको व्यक्ति र दृष्टिकोणका बारे थप पढ्नुहोस्।',
    editorsDeskEyebrow: 'सम्पादकीय डेस्कबाट',
  },
  en: {
    breaking: 'Breaking',
    viewAll: 'View all',
    followFb: 'Follow on Facebook',
    newsletterHeading:
      'Sharp Nepali political analysis, delivered before the news cycle catches up.',
    newsletterBody:
      'Follow on Facebook for daily breakdowns and live debates, or subscribe to the Sunday brief — three things you missed, every week.',
    subscribe: 'Subscribe',
    yourEmail: 'your@email.com',
    editorsDeskCta: "Editor's Desk",
    editorsDeskHeading: (founder) =>
      `${founder} — the editorial voice, coverage priorities and Facebook community behind The Political Review.`,
    editorsDeskBody:
      'Read about the person and the editorial principles behind independent, in-depth, reader-driven Nepali political journalism.',
    editorsDeskEyebrow: "From the Editor's Desk",
  },
};

function FeaturedHero({ article, lang, t }) {
  if (!article) return null;
  const tr = getTranslation(article, lang);
  if (!tr) return null;
  const cat = getCategory(article.category);
  return (
    <section>
      <Link
        href={langPath(lang, `articles/${tr.slug}`)}
        className="group relative block overflow-hidden border border-gold-soft"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-navy-deep sm:aspect-[16/9] md:aspect-[16/8]">
          <img
            src={article.heroImage}
            alt={tr.imageAlt || tr.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5 md:p-12">
          {cat && (
            <div className="mb-3 inline-flex items-center gap-2 border border-gold-soft bg-[#0B1120]/70 px-3 py-1 backdrop-blur md:mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              <span className="text-[10px] font-bold uppercase tracking-[0.32em] text-gold">
                {cat.labels[lang]}
              </span>
            </div>
          )}
          <h1 className="max-w-3xl font-serif text-2xl font-bold leading-[1.15] text-[#F3F4F6] sm:text-3xl md:text-5xl lg:text-[52px]">
            {tr.title}
          </h1>
          <p className="mt-3 line-clamp-3 max-w-2xl text-sm leading-relaxed text-secondary md:mt-4 md:line-clamp-none md:text-base">
            {tr.excerpt}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-gold md:mt-5 md:text-[11px]">
            <span>{article.author}</span>
            <span className="text-[rgba(191,155,48,0.45)]">•</span>
            <span className="text-secondary">
              <FormattedDate
                date={article.publishedAt}
                lang={lang}
                options={{ year: 'numeric', month: 'long', day: 'numeric' }}
              />
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}

function SectionHeader({ title, viewAllHref, viewAllLabel }) {
  return (
    <div className="mt-14 flex items-end justify-between border-b border-gold-soft pb-3">
      <h2 className="font-serif text-2xl font-bold text-[#F3F4F6] md:text-3xl">{title}</h2>
      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold"
        >
          {viewAllLabel} <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

function ArticleGrid({ articles, lang, columns = 3 }) {
  if (!articles || articles.length === 0) return null;
  const cls =
    columns === 2
      ? 'mt-6 grid gap-6 md:grid-cols-2'
      : 'mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3';
  return (
    <section className={cls}>
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} lang={lang} />
      ))}
    </section>
  );
}

function EditorsDeskSection({ lang, t }) {
  return (
    <section className="mt-14 border border-gold-soft bg-navy-card p-6 md:p-10">
      <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div>
          <div className="eyebrow mb-3">{t.editorsDeskEyebrow}</div>
          <h2 className="font-serif text-2xl font-bold leading-tight text-[#F3F4F6] md:text-3xl">
            {t.editorsDeskHeading(site.founder)}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-secondary md:text-base">
            {t.editorsDeskBody}
          </p>
        </div>
        <Link
          href={langPath(lang, 'editors-desk')}
          className="btn-ghost-gold inline-flex items-center gap-2 px-5 py-3 text-xs whitespace-nowrap"
        >
          {t.editorsDeskCta} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}

function FacebookSection({ t }) {
  return (
    <section className="relative mt-20 overflow-hidden border border-gold-soft bg-navy-card p-8 md:p-14">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(191,155,48,0.6)] to-transparent" />
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <div className="eyebrow mb-3">{site.name}</div>
          <h3 className="font-serif text-2xl font-bold leading-[1.15] text-[#F3F4F6] md:text-4xl">
            {t.newsletterHeading}
          </h3>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-secondary">
            {t.newsletterBody}
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <a
            href={site.facebookUrl}
            className="btn-ghost-gold flex items-center justify-center gap-2 px-5 py-4 text-xs"
          >
            <Facebook className="h-4 w-4" fill="currentColor" strokeWidth={0} /> {t.followFb}
          </a>
          <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder={t.yourEmail}
              className="focus-gold flex-1 border border-gold-soft bg-navy-deep px-4 py-3 text-sm text-[#F3F4F6] placeholder:text-muted-km focus:border-gold focus:outline-none"
            />
            <button type="button" className="btn-gold px-5 py-3 text-xs">
              {t.subscribe}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default function HomeContent({ lang, initial }) {
  const t = L[lang] || L.ne;
  const [tick, setTick] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const unsub = subscribeToHomepage(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  // First paint = SSR snapshot. After hydration we re-resolve via service.
  const resolved = hydrated
    ? resolveHomepage(lang, getHomepageConfig())
    : initial?.resolved || resolveHomepage(lang);

  const { hero, secondaries, sections, order, config } = resolved;

  return (
    <>
      {/* Breaking ribbon — derived from the resolved hero */}
      {hero?.isBreaking && getTranslation(hero, lang) && (
        <div className="bg-navy-deep">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 bg-red-700 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              <Flame className="h-3 w-3" /> {t.breaking}
            </span>
            <Link
              href={langPath(lang, `articles/${getTranslation(hero, lang).slug}`)}
              className="truncate text-zinc-200 hover:text-gold"
            >
              {getTranslation(hero, lang).title}
            </Link>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-10">
        {order.map((key) => {
          if (key === 'featuredHero') {
            return <FeaturedHero key={key} article={hero} lang={lang} t={t} />;
          }
          if (key === 'secondaryStories') {
            if (secondaries.length === 0) return null;
            return (
              <div key={key}>
                <SectionHeader
                  title={SECTION_LABELS.secondaryStories[lang]}
                  viewAllHref={null}
                />
                <ArticleGrid articles={secondaries} lang={lang} columns={3} />
              </div>
            );
          }
          if (key === 'editorsDesk' && config.showEditorDeskSection !== false) {
            return <EditorsDeskSection key={key} lang={lang} t={t} />;
          }
          if (
            key === 'facebookPlaceholder' &&
            config.showFacebookSectionPlaceholder !== false
          ) {
            return <FacebookSection key={key} t={t} />;
          }
          // Article section (latestNews / national / international / sports)
          const sec = sections.find((s) => s.key === key);
          if (!sec || sec.type !== 'articles' || (sec.items || []).length === 0) {
            return null;
          }
          const isLatest = key === 'latestNews';
          const viewAllHref = isLatest
            ? langPath(lang, 'national')
            : langPath(lang, key);
          return (
            <div key={key}>
              <SectionHeader
                title={SECTION_LABELS[key][lang]}
                viewAllHref={viewAllHref}
                viewAllLabel={t.viewAll}
              />
              <ArticleGrid articles={sec.items} lang={lang} columns={3} />
            </div>
          );
        })}
      </div>
    </>
  );
}
