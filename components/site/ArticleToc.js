'use client';

import { useEffect, useState } from 'react';
import { List } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

// =============================================================
// ARTICLE TABLE OF CONTENTS
//
// Renders the same list twice — once for the desktop sticky rail,
// once inside a mobile accordion. Both render server-side (so the
// crawler-visible HTML carries every internal link), and the
// client overlay adds scrollspy + smooth-scroll behaviour.
//
// Visibility threshold (≥ 800 words, ≥ 2 H2s) is enforced by the
// parser in lib/articleBody.js — this component just renders
// whatever items it is given.
// =============================================================

const COPY = {
  ne: {
    title: 'सामग्री',
    inThisArticle: 'यो लेखमा',
  },
  en: {
    title: 'In this article',
    inThisArticle: 'In this article',
  },
};

function useActiveId(ids) {
  const [activeId, setActiveId] = useState(ids[0] || null);

  useEffect(() => {
    if (!ids.length) return undefined;
    if (typeof window === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        // Choose the highest visible heading (smallest top within the
        // intersection viewport). Falls back to the first one if nothing
        // is intersecting.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.target.getBoundingClientRect().top - b.target.getBoundingClientRect().top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        // Activate as soon as a heading reaches roughly the top quarter
        // of the viewport so the TOC tracks slightly ahead of the eye.
        rootMargin: '-15% 0px -70% 0px',
        threshold: [0, 1],
      }
    );

    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [ids.join('|')]); // stable dep

  return activeId;
}

function TocList({ items, activeId, onItemClick }) {
  return (
    <ol className="space-y-1.5">
      {items.map((it, i) => {
        const isActive = it.id === activeId;
        return (
          <li key={it.id} className="leading-snug">
            <a
              href={`#${it.id}`}
              onClick={() => onItemClick?.(it.id)}
              className={`group flex gap-2.5 border-l-2 py-1.5 pl-3 text-[14px] transition-colors ${
                isActive
                  ? 'border-gold text-gold'
                  : 'border-transparent text-muted-km hover:border-gold-soft hover:text-secondary'
              }`}
              style={{ fontFamily: 'var(--font-ui), Inter, sans-serif' }}
            >
              <span
                className={`shrink-0 tabular-nums text-[11px] ${
                  isActive ? 'text-gold' : 'text-muted-km'
                }`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="line-clamp-3">{it.text}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function ArticleToc({ items, lang = 'ne', variant = 'both' }) {
  const t = COPY[lang] || COPY.ne;
  const ids = items.map((i) => i.id);
  const activeId = useActiveId(ids);

  if (!items || items.length === 0) return null;

  const showMobile = variant === 'mobile' || variant === 'both';
  const showDesktop = variant === 'desktop' || variant === 'both';

  return (
    <>
      {/* Mobile: collapsible accordion. */}
      {showMobile && (
        <div className="mt-8 lg:hidden">
          <Accordion type="single" collapsible className="border border-gold-soft bg-navy-card">
            <AccordionItem value="toc" className="border-b-0">
              <AccordionTrigger className="px-4 py-3 text-[12px] font-bold uppercase tracking-[0.22em] text-gold hover:no-underline">
                <span className="flex items-center gap-2">
                  <List className="h-3.5 w-3.5" />
                  {t.title}
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 pt-0">
                <TocList items={items} activeId={activeId} />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      )}

      {/* Desktop: sticky right rail. */}
      {showDesktop && (
        <aside
          className="hidden lg:block"
          aria-label={t.inThisArticle}
        >
          <div className="sticky top-[100px]">
            <div className="border-l border-gold-soft pl-5">
              <div
                className="mb-3 text-[11px] font-bold uppercase tracking-[0.28em] text-gold"
                style={{ fontFamily: 'var(--font-ui), Inter, sans-serif' }}
              >
                {t.title}
              </div>
              <ScrollArea className="pr-2" style={{ maxHeight: '70vh' }}>
                <TocList items={items} activeId={activeId} />
              </ScrollArea>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
