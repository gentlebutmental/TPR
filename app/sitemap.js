import { LANGUAGES } from "@/lib/siteConfig";
import { ARTICLES, hasTranslation, getTranslation } from "@/lib/articles";
import { absoluteUrl, langPath } from "@/lib/seo";

export default function sitemap() {
  const entries = [];
  const now = new Date().toISOString();

  // Static pages we publish per language. Editor's Desk is a published page;
  // generic /about no longer exists.
  const staticPaths = ["", "national", "international", "sports", "contact", "editors-desk"];

  // Root redirect: list the default Nepali home as well.
  entries.push({
    url: absoluteUrl("/"),
    lastModified: now,
    changeFrequency: "daily",
    priority: 1,
  });

  for (const { code: lang } of LANGUAGES) {
    for (const sub of staticPaths) {
      entries.push({
        url: absoluteUrl(langPath(lang, sub)),
        lastModified: now,
        changeFrequency: sub === "" ? "hourly" : "daily",
        priority: sub === "" ? 0.9 : 0.7,
      });
    }

    // Article pages — only published in this language.
    for (const a of ARTICLES) {
      if (!hasTranslation(a, lang)) continue;
      const t = getTranslation(a, lang);
      entries.push({
        url: absoluteUrl(langPath(lang, `articles/${t.slug}`)),
        lastModified: a.updatedAt || a.publishedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
