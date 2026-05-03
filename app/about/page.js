import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { site } from "@/lib/siteData";
import { Facebook, Twitter, Youtube } from "lucide-react";

export const metadata = {
  title: "The Influencer — About",
  description:
    "About The Political Review and the journalist behind it — a Facebook-first Nepali political publication.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-navy">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#BF9B30]">
          The Influencer
        </div>
        <h1 className="font-serif text-4xl font-bold text-zinc-50 md:text-5xl">
          About {site.name}
        </h1>
        <p className="mt-6 font-serif text-xl leading-relaxed text-zinc-200 md:text-2xl">
          {site.description}
        </p>

        <div className="mt-12 grid gap-10 md:grid-cols-3">
          <div className="md:col-span-1">
            <div className="overflow-hidden border border-gold-soft bg-navy-card">
              <div className="aspect-square w-full overflow-hidden bg-navy-deep">
                <img
                  src={site.founderImage}
                  alt={site.founder}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="font-serif text-2xl font-bold text-[#F3F4F6]">{site.founder}</h3>
                <p className="text-sm uppercase tracking-[0.22em] text-gold">Editor-in-chief / Founder</p>
                <div className="mt-4 flex gap-2">
                  <a href={site.facebookUrl} className="rounded-sm border border-gold-soft p-2 text-secondary transition-colors hover:border-gold hover:text-gold">
                    <Facebook className="h-4 w-4" />
                  </a>
                  <a href={site.twitterUrl} className="rounded-sm border border-gold-soft p-2 text-secondary transition-colors hover:border-gold hover:text-gold">
                    <Twitter className="h-4 w-4" />
                  </a>
                  <a href={site.youtubeUrl} className="rounded-sm border border-gold-soft p-2 text-secondary transition-colors hover:border-gold hover:text-gold">
                    <Youtube className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 text-base leading-relaxed text-zinc-200 md:col-span-2 md:text-lg">
            <p>
              {site.name} began as a Facebook page — one writer, one camera, and a stubborn
              belief that Nepali political journalism could be both serious and accessible.
              It has since grown into a community of more than two million followers, a weekly
              newsletter and a long-running live debate format.
            </p>
            <p>
              Our reporting starts on Facebook because that is where Nepali political audiences
              actually are. But every story we publish is built to last beyond the feed: deeply
              sourced, edited, and indexed here for the public record.
            </p>
            <h2 className="mt-8 font-serif text-2xl font-bold text-zinc-50">What we cover</h2>
            <ul className="list-disc space-y-2 pl-5 text-zinc-300">
              <li>Federal politics and parliamentary process</li>
              <li>Economy, fiscal policy and the federal budget</li>
              <li>Nepal's foreign relations — India, China and the wider region</li>
              <li>Opinion and long-form analysis</li>
              <li>Reader-driven investigations and community Q&amp;A</li>
            </ul>
            <h2 className="mt-8 font-serif text-2xl font-bold text-zinc-50">Editorial standards</h2>
            <p>
              We do not run pay-to-publish content. We name our sources wherever it is safe to do so.
              When we make a mistake, we correct it on the same page, in public.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
