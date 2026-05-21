/**
 * Export frontend seed modules to backend/data/*.json
 * Run from repo root: node backend/scripts/export_seed.mjs
 */
import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const dataDir = join(root, "backend/data");
mkdirSync(dataDir, { recursive: true });

const { SEED_ARTICLES } = await import(
  join(root, "src/lib/repositories/seedArticles.js")
);
const { CATEGORIES } = await import(join(root, "src/lib/categories.js"));
const { site } = await import(join(root, "src/lib/siteConfig.js"));

function normalizeAuthor(a) {
  if (typeof a === "string") {
    const slug = a
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return { name: a, slug: slug || "author" };
  }
  return a;
}

function normalizeHero(article) {
  const url =
    typeof article.heroImage === "string"
      ? article.heroImage
      : article.heroImage?.url;
  const alt = { ne: "", en: "" };
  for (const lang of ["ne", "en"]) {
    const t = article.translations?.[lang];
    if (t?.imageAlt) alt[lang] = t.imageAlt;
  }
  return { url: url || "/images/hero.jpg", alt };
}

const articles = SEED_ARTICLES.map((a) => {
  const translations = {};
  for (const [lang, t] of Object.entries(a.translations || {})) {
    const { imageAlt, ...rest } = t;
    translations[lang] = rest;
  }
  return {
    legacyId: a.id,
    category: a.category,
    status: a.status,
    isFeatured: !!a.isFeatured,
    isBreaking: !!a.isBreaking,
    publishedAt: a.publishedAt,
    updatedAt: a.updatedAt,
    createdAt: a.publishedAt,
    author: normalizeAuthor(a.author),
    heroImage: normalizeHero(a),
    tags: a.tags || [],
    translations,
  };
});

const categories = CATEGORIES.map((c, i) => ({
  legacyId: c.id,
  slug: c.slug,
  order: i + 1,
  labels: c.labels,
  seoTitle: c.seoTitle,
  seoDescription: c.seoDescription,
}));

const siteSettings = {
  _id: "singleton",
  siteName: site.name,
  titleByLang: site.titleByLang,
  taglineByLang: site.taglineByLang,
  contact: {
    email: site.email,
    phone: site.phone,
    whatsapp: site.whatsapp,
    address: site.address,
  },
  social: {
    facebookUrl: site.facebookUrl,
    twitterUrl: site.twitterUrl,
    youtubeUrl: site.youtubeUrl,
    instagramUrl: site.instagramUrl,
  },
  seo: {
    defaultOgImage: site.defaultOgImage,
    defaultSeoTitleByLang: site.defaultSeoTitleByLang,
    defaultSeoDescriptionByLang: site.defaultSeoDescriptionByLang,
  },
};

writeFileSync(join(dataDir, "seed_articles.json"), JSON.stringify(articles, null, 2));
writeFileSync(join(dataDir, "seed_categories.json"), JSON.stringify(categories, null, 2));
writeFileSync(
  join(dataDir, "seed_site_settings.json"),
  JSON.stringify(siteSettings, null, 2)
);
console.log(`Exported ${articles.length} articles, ${categories.length} categories`);
