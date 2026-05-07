'use client'

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Facebook, Twitter, Youtube, Search, Menu, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  site,
  NAV,
  TOP_BAR,
  LANGUAGES,
  otherLang,
  SWITCHABLE_STATIC_PATHS,
} from "@/lib/siteConfig";

// Given current pathname e.g. "/ne/national", compute the equivalent
// pathname in the other language. Falls back to localized home if the
// path is not a known switchable one.
function computeSwitchHref(pathname, currentLang) {
  const alt = otherLang(currentLang);
  if (!pathname) return `/${alt}`;
  const parts = pathname.split("/").filter(Boolean); // [lang, ...rest]
  if (parts.length === 0) return `/${alt}`;
  const rest = parts.slice(1).join("/");
  if (!rest) return `/${alt}`;

  // Article detail — slugs differ across languages; safest is to
  // fall back to localized home so we never produce a broken URL.
  if (parts[1] === "articles") return `/${alt}`;

  // Known static page — map 1:1.
  if (SWITCHABLE_STATIC_PATHS.has(rest)) return `/${alt}/${rest}`;

  return `/${alt}`;
}

export default function Header({ lang = "ne" }) {
  const pathname = usePathname() || "";
  const [open, setOpen] = useState(false);

  const basePrefix = `/${lang}`;
  const hrefFor = (sub) => (sub ? `${basePrefix}/${sub}` : basePrefix);
  const switchHref = computeSwitchHref(pathname, lang);

  const isActive = (sub) => {
    const target = hrefFor(sub);
    if (sub === "") return pathname === target;
    return pathname === target || pathname.startsWith(target + "/");
  };

  const SocialIcons = ({ size = 14 }) => (
    <div className="flex items-center gap-4">
      <a href={site.facebookUrl} aria-label="Facebook" className="text-muted-km transition-colors hover:text-gold">
        <Facebook style={{ height: size, width: size }} fill="currentColor" strokeWidth={0} />
      </a>
      <a href={site.twitterUrl} aria-label="X / Twitter" className="text-muted-km transition-colors hover:text-gold">
        <Twitter style={{ height: size, width: size }} fill="currentColor" strokeWidth={0} />
      </a>
      <a href={site.youtubeUrl} aria-label="YouTube" className="text-muted-km transition-colors hover:text-gold">
        <Youtube style={{ height: size, width: size }} fill="currentColor" strokeWidth={0} />
      </a>
    </div>
  );

  const LanguageSwitcher = ({ className = "" }) => (
    <div className={`flex items-center divide-x divide-[rgba(191,155,48,0.35)] text-[11px] font-semibold ${className}`}>
      {LANGUAGES.map((l) => {
        const active = l.code === lang;
        const href = l.code === lang ? pathname || `/${lang}` : switchHref;
        return (
          <Link
            key={l.code}
            href={href}
            lang={l.code}
            aria-label={`Switch to ${l.label}`}
            className={`px-2 py-0.5 transition-colors ${
              active ? "text-gold" : "text-muted-km hover:text-gold"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </div>
  );

  // Brand mark: logo + wordmark on a single line
  const Brand = ({ size = "lg" }) => {
    const dims =
      size === "sm"
        ? { logo: 36, text: "text-[17px] md:text-[19px]" }
        : { logo: 72, text: "text-[28px] md:text-[40px] lg:text-[48px]" };
    return (
      <Link href={basePrefix} className="inline-flex items-center gap-3 md:gap-4">
        <Image
          src="/logo.png"
          alt={`${site.name} logo`}
          width={dims.logo * 2}
          height={dims.logo * 2}
          priority
          className="object-contain"
          style={{ width: dims.logo, height: dims.logo }}
        />
        <span lang="en" className={`font-logo whitespace-nowrap uppercase text-[#F3F4F6] ${dims.text}`}>
          {site.name}
        </span>
      </Link>
    );
  };

  return (
    <header className="w-full bg-navy">
      {/* MOBILE */}
      <div className="md:hidden">
        <div className="flex items-center justify-between border-b border-gold-soft bg-navy-deep px-4 py-3">
          <Brand size="sm" />
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button aria-label="Open menu" className="border border-gold-soft bg-navy-card p-2 text-gold">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[86%] max-w-sm border-l border-gold-soft bg-navy-deep p-0 text-[#F3F4F6]">
                <div className="flex items-center justify-between border-b border-gold-soft px-5 py-4">
                  <Link href={basePrefix} onClick={() => setOpen(false)} className="flex items-center gap-2">
                    <Image src="/logo.png" alt={site.name} width={72} height={72} className="h-9 w-9 object-contain" />
                    <span className="font-serif text-sm font-bold uppercase tracking-[0.12em] text-gold">
                      {lang === "ne" ? "मेन्यु" : "Menu"}
                    </span>
                  </Link>
                  <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-muted-km hover:text-gold">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="flex flex-col py-4" aria-label="Primary">
                  {NAV.map((l) => {
                    const active = isActive(l.path);
                    return (
                      <Link
                        key={l.key}
                        href={hrefFor(l.path)}
                        onClick={() => setOpen(false)}
                        className={`flex items-center border-l-[3px] px-6 py-4 nav-label transition-colors ${
                          active
                            ? "border-gold bg-navy-card text-gold"
                            : "border-transparent text-secondary hover:text-gold"
                        }`}
                      >
                        {l.label[lang]}
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-2 border-t border-gold-soft px-6 py-5">
                  <div className="eyebrow mb-3">{lang === "ne" ? "भाषा" : "Language"}</div>
                  <LanguageSwitcher />
                </div>
                <div className="border-t border-gold-soft px-6 py-5">
                  <div className="eyebrow mb-3">{lang === "ne" ? "फलो गर्नुहोस्" : "Follow"}</div>
                  <SocialIcons size={18} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
        <div className="bg-navy px-4 py-2 text-center">
          <span className="text-[10px] uppercase tracking-[0.3em] text-gold">
            {site.taglineByLang[lang]}
          </span>
        </div>
      </div>

      {/* DESKTOP */}
      <div className="hidden md:block">
        {/* Thin utility bar */}
        <div className="bg-navy-deep border-b border-gold-soft">
          <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-5 text-[11px] text-secondary">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 nav-label">
              {TOP_BAR.map((l) => (
                <Link key={l.key} href={hrefFor(l.path)} className="text-muted-km transition-colors hover:text-gold">
                  {l.label[lang]}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <span className="h-3.5 w-px bg-gold/30" />
              <SocialIcons size={14} />
              <span className="h-3.5 w-px bg-gold/30" />
              <button aria-label="Search" className="text-muted-km hover:text-gold"><Search className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        </div>

        {/* Publication header */}
        <div className="mx-auto max-w-7xl px-4 py-8 text-center lg:py-10">
          <Brand size="lg" />
          <div className="mt-4 flex items-center justify-center gap-4">
            <span className="h-px w-20 md:w-28 bg-gradient-to-r from-transparent to-[rgba(191,155,48,0.6)]" />
            <span className="text-[11px] uppercase tracking-[0.34em] text-gold">
              {site.taglineByLang[lang]}
            </span>
            <span className="h-px w-20 md:w-28 bg-gradient-to-l from-transparent to-[rgba(191,155,48,0.6)]" />
          </div>
        </div>

        {/* Main nav */}
        <nav className="bg-navy-deep border-y border-gold-soft" aria-label="Primary">
          <div className="mx-auto max-w-7xl px-2">
            <ul className="flex flex-wrap items-stretch justify-center md:justify-start">
              {NAV.map((l) => {
                const active = isActive(l.path);
                return (
                  <li key={l.key}>
                    <Link
                      href={hrefFor(l.path)}
                      className={`relative block px-5 py-4 nav-label transition-colors ${
                        active ? "text-gold" : "text-secondary hover:text-gold"
                      }`}
                    >
                      {l.label[lang]}
                      {active && <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-gold" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
}
