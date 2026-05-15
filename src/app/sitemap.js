// =============================================================
// SITEMAP — server-side, seed-only.
//
// IMPORTANT: This sitemap is generated from SEED_ARTICLES (the
// shipped server snapshot). LocalStorage admin overlays are
// intentionally NOT reflected here — they exist only in the
// editor's browser. When the FastAPI/Mongo backend lands, this
// sitemap will read directly from the database.
//
// Visibility rule (sacred): only translations whose
// `publishStatus === "published"` may appear, and only under
// the URL of their own language.
// =============================================================

import { LANGUAGES } from "@/lib/siteConfig";
import { SEED_ARTICLES } from "@/lib/repositories/seedArticles";
import {
  hasPublishedTranslation,
  getTranslation,
} from "@/lib/services/articleService";
import { absoluteUrl, langPath } from "@/lib/seo";

// Static, language-mirrored pages.
const STATIC_PATHS = [
  "", // homepage
  "national",
  "international",
  "sports",
  "contact",
  "editors-desk",
];

const PRIORITY_BY_PATH = {
  "": 1.0,
  national: 0.8,
  international: 0.8,
  sports: 0.8,
  "editors-desk": 0.6,
  contact: 0.4,
};

const FREQ_BY_PATH = {
  "": "hourly",
  national: "daily",
  international: "daily",
  sports: "daily",
  "editors-desk": "weekly",
  contact: "yearly",
};

export default function sitemap() {
  const entries = [];
  const now = new Date().toISOString();

  // Root redirect (defaults to /ne) — keep so crawlers find the site root.
  entries.push({
    url: absoluteUrl("/"),
    lastModified: now,
    changeFrequency: "daily",
    priority: 1.0,
  });

  for (const { code: lang } of LANGUAGES) {
    for (const sub of STATIC_PATHS) {
      entries.push({
        url: absoluteUrl(langPath(lang, sub)),
        lastModified: now,
        changeFrequency: FREQ_BY_PATH[sub] || "weekly",
        priority: PRIORITY_BY_PATH[sub] ?? 0.6,
      });
    }

    // Article pages — strictly per-language, published-only.
    for (const a of SEED_ARTICLES) {
      if (!hasPublishedTranslation(a, lang)) continue;
      const t = getTranslation(a, lang);
      entries.push({
        url: absoluteUrl(langPath(lang, `articles/${t.slug}`)),
        lastModified: a.updatedAt || a.publishedAt || now,
        changeFrequency: "weekly",
        priority: a.isFeatured ? 0.9 : 0.7,
      });
    }
  }

  return entries;
}
