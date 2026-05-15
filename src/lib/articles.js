// =============================================================
// LEGACY COMPAT SHIM — please import from
//   `@/lib/services/articleService`
// in new code.
//
// This file is kept so existing imports keep working while we
// migrate the codebase to the service/repository pattern.
// =============================================================

import { SEED_ARTICLES } from "@/lib/repositories/seedArticles";
import {
  getTranslation as svcGetTranslation,
  hasPublishedTranslation,
  getAlternateSlug as svcGetAlternateSlug,
  listPublishedArticles,
  listPublishedByCategory,
  getFeaturedArticle as svcGetFeaturedArticle,
  getArticleBySlug as svcGetArticleBySlug,
} from "@/lib/services/articleService";

// Server-render snapshot (= seed). Anything that used to import
// `ARTICLES` for static params now still works against the seed,
// which is exactly what we want for SSR/SSG.
export const ARTICLES = SEED_ARTICLES;

export const getTranslation = svcGetTranslation;
export const hasTranslation = hasPublishedTranslation;
export const getAlternateSlug = svcGetAlternateSlug;
export const getPublishedArticles = listPublishedArticles;
export const getArticlesByCategory = listPublishedByCategory;
export const getFeaturedArticle = svcGetFeaturedArticle;
export const getArticleBySlug = svcGetArticleBySlug;
