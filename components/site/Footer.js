import Link from "next/link";
import { Facebook, Twitter, Youtube, Instagram, Phone, Mail, Globe } from "lucide-react";
import { site, footerLinks } from "@/lib/siteData";

export default function Footer() {
  return (
    <footer className="mt-20 bg-navy-deep">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <h3 className="font-serif text-2xl font-bold text-zinc-50">{site.name}</h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
              {site.description}
            </p>
            <div className="mt-5 flex gap-3">
              <a href={site.facebookUrl} aria-label="Facebook" className="rounded-full border border-[#2d4267] p-2 text-zinc-300 hover:border-[#C9A961] hover:text-[#C9A961]">
                <Facebook className="h-4 w-4" />
              </a>
              <a href={site.twitterUrl} aria-label="Twitter" className="rounded-full border border-[#2d4267] p-2 text-zinc-300 hover:border-[#C9A961] hover:text-[#C9A961]">
                <Twitter className="h-4 w-4" />
              </a>
              <a href={site.youtubeUrl} aria-label="YouTube" className="rounded-full border border-[#2d4267] p-2 text-zinc-300 hover:border-[#C9A961] hover:text-[#C9A961]">
                <Youtube className="h-4 w-4" />
              </a>
              <a href={site.instagramUrl} aria-label="Instagram" className="rounded-full border border-[#2d4267] p-2 text-zinc-300 hover:border-[#C9A961] hover:text-[#C9A961]">
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="mb-4 font-serif text-xl font-semibold text-zinc-50">
                {heading}
              </h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                {links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-[#C9A961]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="mb-4 font-serif text-xl font-semibold text-zinc-50">Contact Us</h4>
            <ul className="space-y-3 text-sm text-zinc-400">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#C9A961]" />
                <span>{site.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#C9A961]" />
                <span>{site.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#C9A961]" />
                <span>{site.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#2d4267] pt-6 text-xs text-zinc-500 md:flex-row md:items-center">
          <div>Copyright © {new Date().getFullYear()} — {site.name}</div>
          <div className="text-[10px] uppercase tracking-[0.3em]">
            Video Library — Facebook now, YouTube support later.
          </div>
        </div>
      </div>
    </footer>
  );
}
