import Link from "next/link";
import { Facebook, Twitter, Youtube, Instagram, Phone, Mail, Globe } from "lucide-react";
import { site, footerLinks } from "@/lib/siteData";

export default function Footer() {
  return (
    <footer className="mt-24 bg-navy-deep">
      <div className="gold-rule" />
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-4">
          <div>
            <h3 className="display-title text-2xl uppercase text-[#F3F4F6]">{site.name}</h3>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-secondary">
              {site.description}
            </p>
            <div className="mt-6 flex gap-2.5">
              <a href={site.facebookUrl} aria-label="Facebook" className="rounded-sm border border-gold-soft p-2 text-secondary transition-colors hover:border-gold hover:text-gold">
                <Facebook className="h-4 w-4" />
              </a>
              <a href={site.twitterUrl} aria-label="Twitter" className="rounded-sm border border-gold-soft p-2 text-secondary transition-colors hover:border-gold hover:text-gold">
                <Twitter className="h-4 w-4" />
              </a>
              <a href={site.youtubeUrl} aria-label="YouTube" className="rounded-sm border border-gold-soft p-2 text-secondary transition-colors hover:border-gold hover:text-gold">
                <Youtube className="h-4 w-4" />
              </a>
              <a href={site.instagramUrl} aria-label="Instagram" className="rounded-sm border border-gold-soft p-2 text-secondary transition-colors hover:border-gold hover:text-gold">
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="eyebrow mb-5">{heading}</h4>
              <ul className="space-y-3 text-sm text-secondary">
                {links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="transition-colors hover:text-gold">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="eyebrow mb-5">Contact Us</h4>
            <ul className="space-y-3 text-sm text-secondary">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold" />
                <span>{site.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold" />
                <span>{site.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 text-gold" />
                <span>{site.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-gold-soft pt-6 text-xs text-muted-km md:flex-row md:items-center">
          <div>Copyright © {new Date().getFullYear()} — {site.name}. All rights reserved.</div>
          <div className="text-[10px] uppercase tracking-[0.32em] text-gold">
            Video Library — Facebook now, YouTube support later.
          </div>
        </div>
      </div>
    </footer>
  );
}
