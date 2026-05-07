import { getLocalizedMetadata } from "@/lib/seo";
import { site } from "@/lib/siteConfig";
import {
  listPublishedArticles,
  getFeaturedArticle,
} from "@/lib/services/articleService";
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
  // Server-side seed snapshot for the first paint. The client
  // component hydrates and overlays admin edits afterwards.
  const initial = {
    publishedByLang: {
      [lang]: listPublishedArticles(lang),
    },
    featuredByLang: {
      [lang]: getFeaturedArticle(lang),
    },
  };

  return <HomeContent lang={lang} initial={initial} />;
}
