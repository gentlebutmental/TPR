import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { site } from "@/lib/siteData";
import { Phone, Mail, Globe, Facebook, Twitter, Youtube } from "lucide-react";

export const metadata = {
  title: "Contact Us",
  description: "Reach the editorial desk of The Political Review.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-navy">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#BF9B30]">
          Get in Touch
        </div>
        <h1 className="font-serif text-4xl font-bold text-zinc-50 md:text-5xl">Contact Us</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300">
          Tips, corrections, debate invitations or partnership enquiries — we read everything.
        </p>

        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <form className="space-y-4 bg-navy-card p-6">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-[#BF9B30]">Name</label>
              <input type="text" placeholder="Your name" className="mt-1 w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-[#BF9B30]">Email</label>
              <input type="email" placeholder="you@example.com" className="mt-1 w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-[#BF9B30]">Subject</label>
              <input type="text" placeholder="What is this about?" className="mt-1 w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-[#BF9B30]">Message</label>
              <textarea rows={6} placeholder="Tell us more..." className="mt-1 w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
            </div>
            <button type="button" className="w-full bg-[#BF9B30] px-5 py-3 text-sm font-bold uppercase tracking-[0.2em] text-[#0B1120] hover:bg-[#a08428]">
              Send Message
            </button>
          </form>

          <div className="space-y-6">
            <div className="bg-navy-card p-6">
              <h3 className="font-serif text-2xl font-bold text-zinc-50">Editorial Desk</h3>
              <ul className="mt-4 space-y-3 text-sm text-zinc-200">
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#BF9B30]" /> {site.phone}
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#BF9B30]" /> {site.email}
                </li>
                <li className="flex items-center gap-3">
                  <Globe className="h-4 w-4 text-[#BF9B30]" /> {site.address}
                </li>
              </ul>
            </div>
            <div className="bg-navy-card p-6">
              <h3 className="font-serif text-2xl font-bold text-zinc-50">Follow the work</h3>
              <p className="mt-2 text-sm text-zinc-300">
                Most of our day-to-day reporting happens on Facebook first.
              </p>
              <div className="mt-4 flex gap-3">
                <a href={site.facebookUrl} className="flex items-center gap-2 bg-[#1877F2] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white"><Facebook className="h-4 w-4" /> Facebook</a>
                <a href={site.twitterUrl} className="flex items-center gap-2 bg-navy-deep px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white"><Twitter className="h-4 w-4" /> X</a>
                <a href={site.youtubeUrl} className="flex items-center gap-2 bg-navy-deep px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white"><Youtube className="h-4 w-4" /> YouTube</a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
