'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Twitter, Youtube, Search } from "lucide-react";
import { site, topBarLinks, navLinks } from "@/lib/siteData";

export default function Header() {
  const pathname = usePathname();
  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="w-full bg-navy">
      {/* Thin dark utility bar */}
      <div className="bg-navy-deep border-b border-gold-soft">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-5 text-[11px] text-secondary">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 nav-label">
            {topBarLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-muted-km transition-colors hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <a href={site.facebookUrl} aria-label="Facebook" className="text-muted-km transition-colors hover:text-gold">
              <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
            </a>
            <a href={site.twitterUrl} aria-label="X / Twitter" className="text-muted-km transition-colors hover:text-gold">
              <Twitter className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
            </a>
            <a href={site.youtubeUrl} aria-label="YouTube" className="text-muted-km transition-colors hover:text-gold">
              <Youtube className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
            </a>
            <span className="hidden h-3.5 w-px bg-gold/30 sm:block" />
            <button aria-label="Search" className="hidden text-muted-km transition-colors hover:text-gold sm:block">
              <Search className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Publication header */}
      <div className="mx-auto max-w-7xl px-4 py-14 text-center md:py-16">
        <Link href="/" className="inline-block">
          <h1 className="display-title text-3xl uppercase leading-none text-[#F3F4F6] md:text-5xl lg:text-[64px]">
            {site.name}
          </h1>
        </Link>
        <div className="mt-5 flex items-center justify-center gap-4">
          <span className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent to-[rgba(191,155,48,0.6)]" />
          <span className="text-[11px] uppercase tracking-[0.34em] text-gold">
            {site.tagline || "Nepali Politics, Analyzed"}
          </span>
          <span className="h-px w-16 md:w-24 bg-gradient-to-l from-transparent to-[rgba(191,155,48,0.6)]" />
        </div>
      </div>

      {/* Main nav with gold underline active state */}
      <nav className="bg-navy-deep border-y border-gold-soft">
        <div className="mx-auto max-w-7xl px-2">
          <ul className="flex flex-wrap items-stretch justify-center md:justify-start">
            {navLinks.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`relative block px-5 py-4 nav-label transition-colors ${
                      active
                        ? "text-gold"
                        : "text-secondary hover:text-gold"
                    }`}
                  >
                    {l.label}
                    {active && (
                      <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-gold" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
