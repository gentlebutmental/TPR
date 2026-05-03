import Link from "next/link";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import ArticleCard from "@/components/site/ArticleCard";
import FacebookCard from "@/components/site/FacebookCard";
import {
  getFeaturedArticle,
  getLatestArticles,
  articles,
  facebookPosts,
  trendingTopics,
  communityReactions,
  categories,
  site,
} from "@/lib/siteData";
import { Facebook, Flame, ArrowRight, PlayCircle } from "lucide-react";

export const metadata = {
  title: "The Political Review — Nepal. Politics. Perspective.",
  description:
    "Facebook-first Nepali political reporting and editorial analysis. Sharp, serious and unfiltered.",
};

export default function HomePage() {
  const featured = getFeaturedArticle();
  const secondary = articles.filter((a) => !a.featured).slice(0, 2);
  const small = articles.filter((a) => !a.featured).slice(2, 4);
  const latest = getLatestArticles(6);
  const mostShared = [...facebookPosts]
    .sort((a, b) => b.shares - a.shares)
    .slice(0, 3);
  const fbLatest = facebookPosts.slice(0, 3);
  const featuredCatName = categories.find((c) => c.slug === featured.category)?.name;

  return (
    <div className="min-h-screen bg-navy">
      <Header />

      {/* Breaking news banner */}
      {featured?.breaking && (
        <div className="bg-navy-deep">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 text-xs">
            <span className="flex items-center gap-1.5 bg-red-700 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              <Flame className="h-3 w-3" /> Breaking
            </span>
            <Link href={`/articles/${featured.slug}`} className="truncate text-zinc-200 hover:text-[#C9A961]">
              {featured.title}
            </Link>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-10">
        {/* Featured hero */}
        <section>
          <Link
            href={`/articles/${featured.slug}`}
            className="group relative block overflow-hidden"
          >
            <div className="aspect-[16/8] w-full overflow-hidden bg-[#142035]">
              <img
                src={featured.image}
                alt={featured.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
              <div className="mb-3 inline-block bg-[#C9A961] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#1a2942]">
                {featuredCatName}
              </div>
              <h2 className="max-w-3xl font-serif text-3xl font-bold leading-tight text-zinc-50 md:text-5xl">
                {featured.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-200 md:text-base">
                {featured.excerpt}
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-zinc-300">
                <span>{featured.author}</span>
                <span className="text-zinc-500">•</span>
                <span>{featured.date}</span>
                <span className="text-zinc-500">•</span>
                <span>{featured.readTime}</span>
              </div>
            </div>
          </Link>
        </section>

        {/* Two-column secondary cards (large left, two stacked right) like reference */}
        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          {secondary[0] && <ArticleCard article={secondary[0]} size="lg" />}
          <div className="flex flex-col gap-6">
            {small.map((a) => (
              <ArticleCard key={a.slug} article={a} size="sm" />
            ))}
          </div>
        </section>

        {/* Latest Articles */}
        <SectionHeading title="Latest Articles" href="/articles" />
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {latest.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </section>

        {/* Latest from Facebook */}
        <SectionHeading
          title="Latest from Facebook"
          href="/facebook"
          eyebrow="Facebook-first"
          icon={<Facebook className="h-5 w-5 text-[#1877F2]" fill="currentColor" strokeWidth={0} />}
        />
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {fbLatest.map((p) => (
            <FacebookCard key={p.id} post={p} />
          ))}
        </section>

        {/* Most Shared on Facebook + Trending Topics */}
        <div className="mt-16 grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionHeading
              title="Most Shared on Facebook"
              href="/facebook"
              eyebrow="Trending in the community"
              noTopMargin
            />
            <ol className="divide-y divide-[#2d4267] bg-navy-card">
              {mostShared.map((p, i) => (
                <li key={p.id} className="flex items-center gap-4 p-4">
                  <div className="font-serif text-3xl font-bold text-[#C9A961]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="relative h-16 w-24 flex-shrink-0 overflow-hidden bg-[#142035]">
                    <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                    {p.type === "video" && (
                      <PlayCircle className="absolute inset-0 m-auto h-8 w-8 text-white" strokeWidth={1.2} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-base font-semibold leading-snug text-zinc-50">
                      {p.title}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-zinc-400">
                      <span>{(p.shares / 1000).toFixed(1)}K shares</span>
                      <span>{(p.likes / 1000).toFixed(1)}K likes</span>
                      <span>{p.timeAgo}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside>
            <SectionHeading title="Trending Topics" eyebrow="This week" noTopMargin />
            <div className="flex flex-wrap gap-2">
              {trendingTopics.map((t) => (
                <span
                  key={t.tag}
                  className="flex items-center gap-2 bg-navy-card px-3 py-2 text-xs text-zinc-100 hover:bg-[#2a4368]"
                >
                  <span className="text-[#C9A961]">#</span>
                  {t.tag}
                  <span className="text-[10px] text-zinc-400">{t.count}</span>
                </span>
              ))}
            </div>

            <div className="mt-8 bg-navy-card p-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C9A961]">
                Community Reactions
              </div>
              <ul className="mt-3 space-y-4">
                {communityReactions.map((c) => (
                  <li key={c.id} className="text-sm text-zinc-200">
                    <p className="font-serif italic leading-snug">“{c.text}”</p>
                    <div className="mt-1 text-[11px] text-zinc-400">
                      — {c.name}, {c.location}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Newsletter / Follow CTA */}
        <section className="mt-20 bg-navy-card p-8 md:p-14">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#C9A961]">
                Join {site.name}
              </div>
              <h3 className="font-serif text-3xl font-bold leading-tight text-zinc-50 md:text-4xl">
                Sharp Nepali politics, delivered before the news cycle catches up.
              </h3>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-300">
                Follow on Facebook for daily breakdowns and live debates, or
                subscribe to the Sunday brief — three things you missed, every week.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <a
                href={site.facebookUrl}
                className="flex items-center justify-center gap-2 bg-[#1877F2] px-5 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white hover:bg-[#1466d3]"
              >
                <Facebook className="h-4 w-4" fill="currentColor" strokeWidth={0} /> Follow on Facebook
              </a>
              <form className="flex gap-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="flex-1 bg-navy-deep px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#C9A961]"
                />
                <button
                  type="button"
                  className="bg-[#C9A961] px-5 py-3 text-sm font-bold uppercase tracking-[0.2em] text-[#1a2942] hover:bg-[#b89651]"
                >
                  Subscribe
                </button>
              </form>
              <p className="text-[11px] text-zinc-400">
                Video Library — Facebook now, YouTube support later.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function SectionHeading({ title, href, eyebrow, icon, noTopMargin }) {
  return (
    <div className={`flex items-end justify-between border-b border-[#2d4267] pb-3 ${noTopMargin ? "mb-6" : "mb-6 mt-16"}`}>
      <div className="flex items-end gap-3">
        {icon}
        <div>
          {eyebrow && (
            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C9A961]">
              {eyebrow}
            </div>
          )}
          <h2 className="font-serif text-2xl font-bold text-zinc-50 md:text-3xl">{title}</h2>
        </div>
      </div>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-300 hover:text-[#C9A961]"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}
