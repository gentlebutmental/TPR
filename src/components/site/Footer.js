import Link from "next/link";
import { Facebook, Twitter, Youtube, Instagram, Phone, Mail, Globe } from "lucide-react";
import Logo from "@/components/site/Logo";
import { site, FOOTER_COLS } from "@/lib/siteConfig";

export default function Footer({ lang = "ne" }) {
  const basePrefix = `/${lang}`;
  const hrefFor = (sub) => (sub ? `${basePrefix}/${sub}` : basePrefix);

  return (
    <footer className="mt-24 bg-navy-deep">
      <div className="h-px bg-gradient-to-r from-transparent via-[rgba(191,155,48,0.6)] to-transparent" />
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-4">
          <div>
            <Logo variant="footer" lang={lang} href={basePrefix} />
            <h3 lang="en" className="mt-5 font-logo text-2xl font-bold uppercase text-[#F3F4F6]">{site.name}</h3>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-secondary">
              {site.defaultSeoDescriptionByLang[lang]}
            </p>
            <div className="mt-6 flex gap-2.5">
              <a href={site.facebookUrl} aria-label="Facebook" className="rounded-sm border border-gold-soft p-2 text-secondary hover:border-gold hover:text-gold"><Facebook className="h-4 w-4" /></a>
              <a href={site.twitterUrl} aria-label="Twitter" className="rounded-sm border border-gold-soft p-2 text-secondary hover:border-gold hover:text-gold"><Twitter className="h-4 w-4" /></a>
              <a href={site.youtubeUrl} aria-label="YouTube" className="rounded-sm border border-gold-soft p-2 text-secondary hover:border-gold hover:text-gold"><Youtube className="h-4 w-4" /></a>
              <a href={site.instagramUrl} aria-label="Instagram" className="rounded-sm border border-gold-soft p-2 text-secondary hover:border-gold hover:text-gold"><Instagram className="h-4 w-4" /></a>
            </div>
          </div>

          {FOOTER_COLS.map((col) => (
            <div key={col.heading[lang]}>
              <h4 className="eyebrow mb-5">{col.heading[lang]}</h4>
              <ul className="space-y-3 text-sm text-secondary">
                {col.items.map((l) => (
                  <li key={l.path}>
                    <Link href={hrefFor(l.path)} className="hover:text-gold">{l.label[lang]}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="eyebrow mb-5">{lang === "ne" ? "सम्पर्क" : "Contact"}</h4>
            <ul className="space-y-3 text-sm text-secondary">
              <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-gold" /><span>{site.phone}</span></li>
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-gold" /><span>{site.email}</span></li>
              <li className="flex items-center gap-2.5"><Globe className="h-4 w-4 text-gold" /><span>{site.address[lang]}</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-gold-soft pt-6 text-xs text-muted-km md:flex-row md:items-center">
          <div>{lang === "ne" ? "सर्वाधिकार सुरक्षित" : "©"} {new Date().getFullYear()} — {site.name}</div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-gold">
            {lang === "ne" ? "भिडियो लाइब्रेरी — अहिले फेसबुक, पछि युट्युब" : "Video Library — Facebook now, YouTube support later."}
          </div>
        </div>
      </div>
    </footer>
  );
}
