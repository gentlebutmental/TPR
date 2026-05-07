'use client';

import Link from 'next/link';
import { Flame, ArrowRight, Facebook } from 'lucide-react';
import ArticleCard from '@/components/site/ArticleCard';
import FormattedDate from '@/components/site/FormattedDate';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { langPath } from '@/lib/seo';
import { site } from '@/lib/siteConfig';
import { getTranslation } from '@/lib/services/articleService';
import { useArticleStore } from '@/lib/hooks/useArticleStore';

const L = {
  ne: {
    breaking: 'ब्रेकिङ',
    latest: 'ताजा समाचार',
    viewAll: 'सबै हेर्नुहोस्',
    readMore: 'थप पढ्नुहोस्',
    followFb: 'फेसबुकमा फलो गर्नुहोस्',
    newsletterHeading: 'नेपाली राजनीतिको गहिरो विश्लेषण — हप्तामा एक पटक',
    newsletterBody:
      'फेसबुकमा दैनिक ब्रेकडाउन र लाइभ डिबेटका लागि फलो गर्नुहोस्, वा हप्ताको संक्षिप्त तीन मुख्य समाचार इमेलमा पाउन सब्स्क्राइब गर्नुहोस्।',
    subscribe: 'सब्स्क्राइब',
    yourEmail: 'तपाईंको इमेल',
    section: 'खण्ड',
  },
  en: {
    breaking: 'Breaking',
    latest: 'Latest News',
    viewAll: 'View all',
    readMore: 'Read more',
    followFb: 'Follow on Facebook',
    newsletterHeading:
      'Sharp Nepali political analysis, delivered before the news cycle catches up.',
    newsletterBody:
      'Follow on Facebook for daily breakdowns and live debates, or subscribe to the Sunday brief — three things you missed, every week.',
    subscribe: 'Subscribe',
    yourEmail: 'your@email.com',
    section: 'Section',
  },
};

export default function HomeContent({ lang, initial }) {
  const t = L[lang] || L.ne;
  const store = useArticleStore(initial);
  const featured = store.featured(lang);
  const featuredT = featured ? getTranslation(featured, lang) : null;
  const featuredCat = featured ? getCategory(featured.category) : null;
  const others = store.published(lang).filter(
    (a) => featured && a.id !== featured.id
  );

  return (
    <>
      {featured?.isBreaking && featuredT && (
        <div className="bg-navy-deep">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 bg-red-700 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              <Flame className="h-3 w-3" /> {t.breaking}
            </span>
            <Link href={langPath(lang, `articles/${featuredT.slug}`)} className="truncate text-zinc-200 hover:text-gold">
              {featuredT.title}
            </Link>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-10">
        {featured && featuredT && (
          <section>
            <Link href={langPath(lang, `articles/${featuredT.slug}`)} className="group relative block overflow-hidden border border-gold-soft">
              <div className="aspect-[4/3] w-full overflow-hidden bg-navy-deep sm:aspect-[16/9] md:aspect-[16/8]">
                <img src={featured.heroImage} alt={featuredT.imageAlt || featuredT.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-12">
                {featuredCat && (
                  <div className="mb-3 inline-flex items-center gap-2 border border-gold-soft bg-[#0B1120]/70 px-3 py-1 backdrop-blur md:mb-4">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.32em] text-gold">
                      {featuredCat.labels[lang]}
                    </span>
                  </div>
                )}
                <h1 className="max-w-3xl font-serif text-2xl font-bold leading-[1.15] text-[#F3F4F6] sm:text-3xl md:text-5xl lg:text-[52px]">
                  {featuredT.title}
                </h1>
                <p className="mt-3 line-clamp-3 max-w-2xl text-sm leading-relaxed text-secondary md:mt-4 md:line-clamp-none md:text-base">
                  {featuredT.excerpt}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-gold md:mt-5 md:text-[11px]">
                  <span>{featured.author}</span>
                  <span className="text-[rgba(191,155,48,0.45)]">•</span>
                  <span className="text-secondary">
                    <FormattedDate
                      date={featured.publishedAt}
                      lang={lang}
                      options={{ year: 'numeric', month: 'long', day: 'numeric' }}
                    />
                  </span>
                </div>
              </div>
            </Link>
          </section>
        )}

        <div className="mt-14 flex items-end justify-between border-b border-gold-soft pb-3">
          <h2 className="font-serif text-2xl font-bold text-[#F3F4F6] md:text-3xl">{t.latest}</h2>
          <Link href={langPath(lang, 'national')} className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold">
            {t.viewAll} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <section className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {others.slice(0, 6).map((a) => (
            <ArticleCard key={a.id} article={a} lang={lang} />
          ))}
          {others.length === 0 && !featured && (
            <div className="col-span-full border border-gold-soft bg-navy-card p-10 text-center text-secondary">
              {lang === 'ne'
                ? 'हाल कुनै लेख प्रकाशित भएको छैन।'
                : 'No articles have been published yet.'}
            </div>
          )}
        </section>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={langPath(lang, c.slug)} className="card-km group flex items-center justify-between p-5">
              <div>
                <div className="eyebrow">{t.section}</div>
                <div className="mt-1 font-serif text-xl font-bold text-[#F3F4F6] group-hover:text-gold">
                  {c.labels[lang]}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-gold" />
            </Link>
          ))}
        </div>

        <section className="mt-14 border border-gold-soft bg-navy-card p-6 md:p-10">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <div className="eyebrow mb-3">{lang === 'ne' ? 'सम्पादकीय डेस्कबाट' : "From the Editor's Desk"}</div>
              <h2 className="font-serif text-2xl font-bold leading-tight text-[#F3F4F6] md:text-3xl">
                {lang === 'ne'
                  ? `${site.founder} — सम्पादकीय आवाज, कभरेज प्राथमिकता र फेसबुक समुदायको परिचय।`
                  : `${site.founder} — the editorial voice, coverage priorities and Facebook community behind The Political Review.`}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-secondary md:text-base">
                {lang === 'ne'
                  ? 'स्वतन्त्र, गहिरो र पाठक-केन्द्रित नेपाली राजनीतिक पत्रकारिताको पछाडिको व्यक्ति र दृष्टिकोणका बारे थप पढ्नुहोस्।'
                  : 'Read about the person and the editorial principles behind independent, in-depth, reader-driven Nepali political journalism.'}
              </p>
            </div>
            <Link href={langPath(lang, 'editors-desk')} className="btn-ghost-gold inline-flex items-center gap-2 px-5 py-3 text-xs whitespace-nowrap">
              {lang === 'ne' ? 'सम्पादकीय डेस्क' : "Editor's Desk"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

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
              <a href={site.facebookUrl} className="btn-ghost-gold flex items-center justify-center gap-2 px-5 py-4 text-xs">
                <Facebook className="h-4 w-4" fill="currentColor" strokeWidth={0} /> {t.followFb}
              </a>
              <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
                <input type="email" placeholder={t.yourEmail} className="focus-gold flex-1 border border-gold-soft bg-navy-deep px-4 py-3 text-sm text-[#F3F4F6] placeholder:text-muted-km focus:border-gold focus:outline-none" />
                <button type="button" className="btn-gold px-5 py-3 text-xs">{t.subscribe}</button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
