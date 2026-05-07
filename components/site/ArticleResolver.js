'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import ArticleView from '@/components/site/ArticleView';
import { langPath } from '@/lib/seo';
import {
  getArticleBySlug,
  hasPublishedTranslation,
  subscribeToArticles,
} from '@/lib/services/articleService';
import { useSearchParams } from 'next/navigation';

// =============================================================
// ARTICLE RESOLVER (client-side fallback)
//
// Used ONLY for slugs that aren't present in the seed snapshot —
// i.e. articles created/edited via the admin overlay that live in
// localStorage. For seed articles, `app/[lang]/articles/[slug]/page.js`
// renders <ArticleView> server-side directly so the body is in the
// crawlable HTML.
//
// This component:
//   - reads the live (server seed ⊕ client overlay) view of the
//     article from `getArticleBySlug`
//   - subscribes to overlay changes so live admin edits hot-update
//     the rendered view
//   - honours `?preview=1` to bypass the publish gate for editors
//   - renders a 404 view when the slug doesn't resolve OR when the
//     translation isn't published in this language and we're not
//     in preview mode
// =============================================================

function NotFound({ lang }) {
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
      <Link
        href={langPath(lang, '')}
        className="btn-ghost-gold mt-6 inline-flex items-center gap-2 px-5 py-3 text-xs"
      >
        <ArrowLeft className="h-3 w-3" />{' '}
        {lang === 'ne' ? 'गृहपृष्ठमा जानुहोस्' : 'Go to homepage'}
      </Link>
    </div>
  );
}

export default function ArticleResolver({ lang, slug }) {
  const sp = useSearchParams();
  const isPreview = sp?.get('preview') === '1';
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsub = subscribeToArticles(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  // Read live state. On the server this resolves to seed only; on the
  // client it reflects the localStorage overlay (admin-only article,
  // edited title, etc).
  const article = getArticleBySlug(lang, slug);

  if (!article) return <NotFound lang={lang} />;

  if (!isPreview && !hasPublishedTranslation(article, lang)) {
    return <NotFound lang={lang} />;
  }

  return <ArticleView article={article} lang={lang} isPreview={isPreview} />;
}
