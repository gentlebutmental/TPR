import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FacebookCard from "@/components/site/FacebookCard";
import {
  facebookPosts,
  facebookVideos,
  communityReactions,
  site,
} from "@/lib/siteData";
import { Facebook, PlayCircle, ThumbsUp, MessageCircle, Share2 } from "lucide-react";

export const metadata = {
  title: "Facebook Updates",
  description:
    "Latest posts, videos and live debates from The Political Review on Facebook.",
};

const formatNum = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return String(n);
};

export default function FacebookPage() {
  const mostShared = [...facebookPosts].sort((a, b) => b.shares - a.shares);

  return (
    <div className="min-h-screen bg-navy">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-12">
        {/* Hero / Follow CTA */}
        <section className="flex flex-col items-start justify-between gap-6 bg-gradient-to-br from-[#1877F2] to-[#0e4f9e] p-8 md:flex-row md:items-center md:p-12">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-white/80">
              <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
              Facebook-first publication
            </div>
            <h1 className="font-serif text-3xl font-bold leading-tight text-white md:text-5xl">
              Where the conversation actually happens.
            </h1>
            <p className="mt-3 max-w-xl text-sm text-white/85 md:text-base">
              Daily breakdowns, weekly live debates, and the most engaged Nepali political community on the platform.
            </p>
          </div>
          <a
            href={site.facebookUrl}
            className="flex items-center gap-2 bg-white px-6 py-4 text-sm font-bold uppercase tracking-[0.2em] text-[#1877F2] hover:bg-zinc-100"
          >
            <Facebook className="h-4 w-4" fill="currentColor" strokeWidth={0} /> Follow on Facebook
          </a>
        </section>

        {/* Latest from Facebook */}
        <h2 className="mb-6 mt-12 border-b border-[rgba(191,155,48,0.22)] pb-3 font-serif text-2xl font-bold text-zinc-50 md:text-3xl">
          Latest from Facebook
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {facebookPosts.map((p) => (
            <FacebookCard key={p.id} post={p} />
          ))}
        </div>

        {/* Facebook Video Highlights */}
        <h2 className="mb-6 mt-16 border-b border-[rgba(191,155,48,0.22)] pb-3 font-serif text-2xl font-bold text-zinc-50 md:text-3xl">
          Facebook Video Highlights
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {facebookVideos.map((v) => (
            <div key={v.id} className="group cursor-pointer bg-navy-card transition-colors hover:bg-[#1a2435]">
              <div className="relative aspect-video overflow-hidden bg-[#080D18]">
                <img src={v.image} alt={v.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <PlayCircle className="h-12 w-12 text-white" strokeWidth={1.2} />
                </div>
                <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-0.5 text-[10px] font-bold text-white">
                  {v.duration}
                </div>
              </div>
              <div className="p-4">
                <p className="font-serif text-base font-semibold leading-snug text-zinc-50 group-hover:text-[#BF9B30]">
                  {v.title}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">{v.views} views</p>
              </div>
            </div>
          ))}
        </div>

        {/* Most Shared */}
        <h2 className="mb-6 mt-16 border-b border-[rgba(191,155,48,0.22)] pb-3 font-serif text-2xl font-bold text-zinc-50 md:text-3xl">
          Most Shared on Facebook
        </h2>
        <ol className="divide-y divide-[rgba(191,155,48,0.22)] bg-navy-card">
          {mostShared.map((p, i) => (
            <li key={p.id} className="grid grid-cols-[auto_auto_1fr_auto] items-center gap-4 p-4">
              <div className="font-serif text-3xl font-bold text-[#BF9B30]">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="relative h-16 w-24 flex-shrink-0 overflow-hidden bg-[#080D18]">
                <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="font-serif text-base font-semibold leading-snug text-zinc-50">
                  {p.title}
                </p>
                <div className="mt-1 text-[11px] text-zinc-400">{p.timeAgo}</div>
              </div>
              <div className="hidden gap-4 text-xs text-zinc-300 md:flex">
                <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5 text-[#BF9B30]" />{formatNum(p.likes)}</span>
                <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5 text-[#BF9B30]" />{formatNum(p.comments)}</span>
                <span className="flex items-center gap-1"><Share2 className="h-3.5 w-3.5 text-[#BF9B30]" />{formatNum(p.shares)}</span>
              </div>
            </li>
          ))}
        </ol>

        {/* Community Reactions */}
        <h2 className="mb-6 mt-16 border-b border-[rgba(191,155,48,0.22)] pb-3 font-serif text-2xl font-bold text-zinc-50 md:text-3xl">
          Community Reactions
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {communityReactions.map((c) => (
            <div key={c.id} className="bg-navy-card p-6">
              <p className="font-serif text-lg italic leading-snug text-zinc-100">“{c.text}”</p>
              <div className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-[#BF9B30]">
                — {c.name}, {c.location}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-xs uppercase tracking-[0.3em] text-zinc-400">
          Video Library — Facebook now, YouTube support later.
        </p>
      </main>
      <Footer />
    </div>
  );
}
