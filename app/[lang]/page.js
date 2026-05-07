import { getLocalizedMetadata } from "@/lib/seo";
import { site } from "@/lib/siteConfig";
import { resolveHomepage } from "@/lib/services/homepageService";
import { resolveBreakingStrip } from "@/lib/services/breakingNewsService";
import HomeContent from "@/components/site/HomeContent";

export async function generateMetadata({ params }) {
  return getLocalizedMetadata({
    lang: params.lang,
    pageTitle: site.defaultSeoTitleByLang[params.lang],
    pageDescription: site.defaultSeoDescriptionByLang[params.lang],
    subPath: "",
  });
}

export default function HomePage({ params }) {
  const { lang } = params;
  // Server-side seed snapshot used for the first paint. The
  // client component re-resolves on hydration to overlay any
  // admin curation edits stored in localStorage.
  const initial = {
    resolved: resolveHomepage(lang),
    breakingItems: resolveBreakingStrip(lang),
  };
  return <HomeContent lang={lang} initial={initial} />;
}
