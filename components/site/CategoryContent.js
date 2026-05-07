'use client';

import Link from 'next/link';
import ArticleCard from '@/components/site/ArticleCard';
import { CATEGORIES, getCategory } from '@/lib/categories';
import { langPath } from '@/lib/seo';
import { getCategoryIntro } from '@/lib/categoryIntros';
import { useArticleStore } from '@/lib/hooks/useArticleStore';

export default function CategoryContent({ lang, category, initial }) {
  const c = getCategory(category);
  const store = useArticleStore(initial);
  const articles = store.byCategory(lang, category);

  if (!c) return null;

  const intro = getCategoryIntro(category, lang);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <header className="mb-10">
        <div className="eyebrow mb-2">{lang === 'ne' ? 'खण्ड' : 'Category'}</div>
        <h1 className="font-serif text-4xl font-bold text-[#F3F4F6] md:text-5xl">
          {c.labels[lang]}
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-secondary md:text-base">
          {c.seoDescription[lang]}
        </p>
        {intro && (
          <div className="mt-6 max-w-3xl border-l-2 border-gold-soft pl-4 text-sm leading-relaxed text-secondary md:text-base">
            <p>{intro}</p>
          </div>
        )}
      </header>

      <nav
        aria-label={lang === 'ne' ? 'अन्य खण्डहरू' : 'Other sections'}
        className="mb-10 flex flex-wrap gap-2"
      >
        {CATEGORIES.map((cat) => {
          const active = cat.slug === c.slug;
          return (
            <Link
              key={cat.slug}
              href={langPath(lang, cat.slug)}
              className={`border px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] transition-colors ${
                active
                  ? 'border-gold bg-gold/10 text-gold'
                  : 'border-gold-soft bg-navy-card text-secondary hover:border-gold hover:text-gold'
              }`}
            >
              {cat.labels[lang]}
            </Link>
          );
        })}
      </nav>

      {articles.length === 0 ? (
        <div className="border border-gold-soft bg-navy-card p-10 text-center text-secondary">
          {lang === 'ne'
            ? 'यस खण्डमा हाल कुनै समाचार प्रकाशित भएको छैन। केही समयपछि पुन: हेर्नुहोस्।'
            : 'No articles have been published in this section yet. Please check back soon.'}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
