'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  listAllArticles,
  listPublishedArticles,
  listPublishedByCategory,
  getFeaturedArticle,
  getArticleBySlug,
  getArticleById,
  subscribeToArticles,
} from '@/lib/services/articleService';

// =============================================================
// useArticleStore
//
// A small client hook that returns a snapshot of the article
// list and re-renders when the localStorage overlay changes.
//
// `initial` is the SSR snapshot the server passed in (so the
// first paint matches HTML and we avoid hydration mismatches);
// after mount, the hook switches to live data from the service.
// =============================================================

export function useArticleStore(initial) {
  const [tick, setTick] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const unsub = subscribeToArticles(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  const all = useCallback(
    () => (hydrated ? listAllArticles() : initial?.all || []),
    [hydrated, initial, tick]
  );
  const published = useCallback(
    (lang) =>
      hydrated
        ? listPublishedArticles(lang)
        : (initial?.publishedByLang?.[lang] || []),
    [hydrated, initial, tick]
  );
  const byCategory = useCallback(
    (lang, category) =>
      hydrated
        ? listPublishedByCategory(lang, category)
        : (initial?.publishedByLang?.[lang] || []).filter((a) => a.category === category),
    [hydrated, initial, tick]
  );
  const featured = useCallback(
    (lang) =>
      hydrated
        ? getFeaturedArticle(lang)
        : (initial?.featuredByLang?.[lang] || null),
    [hydrated, initial, tick]
  );
  const bySlug = useCallback(
    (lang, slug) => (hydrated ? getArticleBySlug(lang, slug) : null),
    [hydrated, tick]
  );
  const byId = useCallback(
    (id) => (hydrated ? getArticleById(id) : null),
    [hydrated, tick]
  );

  return { all, published, byCategory, featured, bySlug, byId, hydrated, tick };
}
