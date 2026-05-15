'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Flame, Radio, ArrowRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import {
  resolveBreakingStrip,
  subscribeToBreakingNews,
} from '@/lib/services/breakingNewsService';
import { subscribeToArticles } from '@/lib/services/articleService';
import { BREAKING_LABELS_LOCALIZED } from '@/lib/repositories/seedBreakingNews';

const LABEL_COLOR = {
  Breaking: 'bg-red-700 text-white',
  Developing: 'bg-amber-500 text-zinc-950',
  Live: 'bg-emerald-600 text-white',
  Update: 'bg-gold text-[#0B1120]',
};

function Pill({ label, lang }) {
  const localized =
    BREAKING_LABELS_LOCALIZED[label]?.[lang] || label;
  return (
    <span
      className={`flex items-center gap-1 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] ${
        LABEL_COLOR[label] || 'bg-gold text-[#0B1120]'
      }`}
    >
      {label === 'Breaking' && <Flame className="h-3 w-3" />}
      {label === 'Live' && <Radio className="h-3 w-3 animate-pulse" />}
      {localized}
    </span>
  );
}

function Card({ item, lang }) {
  const Wrapper = item.href ? Link : 'div';
  const wrapperProps = item.href
    ? item.isExternal
      ? { href: item.href, target: '_blank', rel: 'noreferrer' }
      : { href: item.href }
    : {};
  const ctaLabel =
    item.linkLabel ||
    (lang === 'ne' ? 'पढ्नुहोस्' : 'Read');
  return (
    <Wrapper
      {...wrapperProps}
      className={`group flex w-[80vw] max-w-[420px] flex-shrink-0 snap-start flex-col gap-1.5 border border-gold-soft bg-navy-card px-3 py-2.5 transition-colors sm:w-[360px] md:w-[400px] ${
        item.href ? 'hover:border-gold' : ''
      }`}
    >
      {/* Top row: just the label pill — leaves the title full card width. */}
      <div className="flex items-center">
        <Pill label={item.label} lang={lang} />
      </div>

      {/* Title — full card width, allows up to 3 lines on mobile / 2 on desktop. */}
      <div
        className="line-clamp-3 text-[13.5px] font-semibold leading-snug text-[#F3F4F6] group-hover:text-gold md:line-clamp-2 md:text-[14px]"
        lang={lang}
      >
        {item.title}
      </div>

      {/* Summary (optional) — clamped to 1 line so the card stays compact. */}
      {item.summary && (
        <div className="line-clamp-1 text-[11px] text-secondary" lang={lang}>
          {item.summary}
        </div>
      )}

      {/* CTA on its own row aligned right, never squeezes the title. */}
      {item.href && (
        <div className="mt-auto pt-1 text-right">
          <span className="inline-flex max-w-full items-center text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
            <span className="truncate">{ctaLabel}</span>
            {item.isExternal ? (
              <ExternalLink className="ml-1 h-3 w-3 flex-shrink-0" />
            ) : (
              <ArrowRight className="ml-1 h-3 w-3 flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
            )}
          </span>
        </div>
      )}
    </Wrapper>
  );
}

export default function BreakingNewsStrip({ lang, initialItems }) {
  const [items, setItems] = useState(initialItems || []);
  const [hydrated, setHydrated] = useState(false);
  const scrollerRef = useRef(null);

  useEffect(() => {
    const refresh = () => setItems(resolveBreakingStrip(lang));
    setHydrated(true);
    refresh();
    const off1 = subscribeToBreakingNews(refresh);
    const off2 = subscribeToArticles(refresh);
    // Refresh once a minute so the time-window check stays current
    // when the user leaves the tab open.
    const tick = setInterval(refresh, 60_000);
    return () => {
      off1();
      off2();
      clearInterval(tick);
    };
  }, [lang]);

  if (items.length === 0) return null;

  const labelGroup =
    lang === 'ne'
      ? 'ब्रेकिङ समाचार'
      : 'Breaking news';

  const scrollBy = (delta) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div
      className="border-y border-gold-soft bg-navy-deep"
      role="region"
      aria-label={labelGroup}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 md:gap-3 md:px-4">
        {/* Group header — visible only on >= md so mobile keeps room for cards. */}
        <div className="hidden flex-shrink-0 items-center gap-2 border-r border-gold-soft pr-3 text-[10px] font-bold uppercase tracking-[0.22em] text-gold md:flex">
          <Flame className="h-3.5 w-3.5" />
          {labelGroup}
        </div>

        {/* Scroller */}
        <div
          ref={scrollerRef}
          className="min-w-0 flex-1 overflow-x-auto scroll-smooth"
          style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'thin' }}
        >
          <div className="flex gap-2 md:gap-3">
            {items.map((it) => (
              <Card key={it.id} item={it} lang={lang} />
            ))}
          </div>
        </div>

        {/* Desktop scroll buttons (only when >1 item) */}
        {items.length > 1 && (
          <div className="hidden flex-shrink-0 items-center gap-1 md:flex">
            <button
              type="button"
              onClick={() => scrollBy(-360)}
              className="border border-gold-soft bg-navy-card p-1.5 text-secondary hover:text-gold"
              aria-label="Scroll breaking news left"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(360)}
              className="border border-gold-soft bg-navy-card p-1.5 text-secondary hover:text-gold"
              aria-label="Scroll breaking news right"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
