'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Twitter, Youtube } from "lucide-react";
import { site, topBarLinks, navLinks } from "@/lib/siteData";

export default function Header() {
  const pathname = usePathname();
  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="w-full bg-navy">
      {/* Thin gold top bar */}
      <div className="bg-[#C9A961]">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-4 text-[12px] font-medium text-[#1a2942]">
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {topBarLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="transition-opacity hover:opacity-70"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <a href={site.facebookUrl} aria-label="Facebook" className="hover:opacity-70">
              <Facebook className="h-4 w-4" fill="currentColor" strokeWidth={0} />
            </a>
            <a href={site.twitterUrl} aria-label="X / Twitter" className="hover:opacity-70">
              <Twitter className="h-4 w-4" fill="currentColor" strokeWidth={0} />
            </a>
            <a href={site.youtubeUrl} aria-label="YouTube" className="hover:opacity-70">
              <Youtube className="h-4 w-4" fill="currentColor" strokeWidth={0} />
            </a>
          </div>
        </div>
      </div>

      {/* Publication header */}
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <Link href="/" className="inline-block">
          <h1 className="font-serif text-3xl font-bold uppercase leading-none tracking-[0.06em] text-zinc-50 md:text-5xl lg:text-6xl">
            {site.name}
          </h1>
        </Link>
      </div>

      {/* Main nav with active gold tab */}
      <nav className="border-t border-[#2d4267]">
        <div className="mx-auto max-w-7xl px-4">
          <ul className="flex flex-wrap items-stretch">
            {navLinks.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`block px-6 py-4 text-sm font-medium tracking-wide transition-colors ${
                      active
                        ? "bg-[#C9A961] text-[#1a2942]"
                        : "text-zinc-200 hover:text-[#C9A961]"
                    }`}
                  >
                    {l.label}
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
