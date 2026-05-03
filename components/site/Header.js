'use client'

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Facebook, Twitter, Youtube, Search, Menu, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { site, topBarLinks, navLinks } from "@/lib/siteData";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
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

  return (
    <header className="w-full bg-navy">
      {/* ============================= */}
      {/* MOBILE BAR (logo + hamburger) */}
      {/* ============================= */}
      <div className="md:hidden">
        <div className="flex items-center justify-between border-b border-gold-soft bg-navy-deep px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt={site.name} width={44} height={44} className="h-11 w-11 object-contain" priority />
            <div className="leading-tight">
              <div className="font-serif text-[15px] font-bold uppercase tracking-[0.08em] text-[#F3F4F6]">
                The Political
              </div>
              <div className="font-serif text-[15px] font-bold uppercase tracking-[0.08em] text-gold -mt-0.5">
                Review
              </div>
            </div>
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open menu"
                className="border border-gold-soft bg-navy-card p-2 text-gold transition-colors hover:border-gold"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[86%] max-w-sm border-l border-gold-soft bg-navy-deep p-0 text-[#F3F4F6]"
            >
              <div className="flex items-center justify-between border-b border-gold-soft px-5 py-4">
                <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2">
                  <Image src="/logo.png" alt={site.name} width={36} height={36} className="h-9 w-9 object-contain" />
                  <span className="font-serif text-sm font-bold uppercase tracking-[0.12em] text-gold">
                    Menu
                  </span>
                </Link>
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-muted-km hover:text-gold">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex flex-col py-4">
                {navLinks.map((l) => {
                  const active = isActive(l.href);
                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className={`relative flex items-center justify-between border-l-[3px] px-6 py-4 text-sm font-medium uppercase tracking-[0.22em] transition-colors ${
                        active
                          ? "border-gold bg-navy-card text-gold"
                          : "border-transparent text-secondary hover:text-gold"
                      }`}
                    >
                      {l.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-2 border-t border-gold-soft px-6 py-5">
                <div className="eyebrow mb-3">Sections</div>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs uppercase tracking-[0.2em] text-secondary">
                  {topBarLinks.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="hover:text-gold"
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-gold-soft px-6 py-5">
                <div className="eyebrow mb-3">Follow</div>
                <SocialIcons size={18} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* ============================= */}
      {/* DESKTOP / TABLET HEADER       */}
      {/* ============================= */}
      <div className="hidden md:block">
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
              <SocialIcons size={14} />
              <span className="hidden h-3.5 w-px bg-gold/30 sm:block" />
              <button aria-label="Search" className="hidden text-muted-km transition-colors hover:text-gold sm:block">
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Publication header with logo */}
        <div className="mx-auto max-w-7xl px-4 py-10 text-center md:py-12">
          <Link href="/" className="inline-block">
            <Image
              src="/logo.png"
              alt={site.name}
              width={520}
              height={520}
              priority
              className="mx-auto h-auto w-[180px] md:w-[220px] lg:w-[240px] object-contain"
            />
          </Link>
          <div className="mt-5 flex items-center justify-center gap-4">
            <span className="h-px w-20 md:w-28 bg-gradient-to-r from-transparent to-[rgba(191,155,48,0.6)]" />
            <span className="text-[11px] uppercase tracking-[0.34em] text-gold">
              {site.tagline || "Nepali Politics, Analyzed"}
            </span>
            <span className="h-px w-20 md:w-28 bg-gradient-to-l from-transparent to-[rgba(191,155,48,0.6)]" />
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
                        active ? "text-gold" : "text-secondary hover:text-gold"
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
      </div>
    </header>
  );
}
