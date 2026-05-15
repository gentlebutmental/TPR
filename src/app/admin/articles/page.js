'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Circle,
  Star,
  Flame,
  Eye,
  PenSquare,
  Database,
} from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';
import {
  hasOverlay,
  listAllArticles,
  resetSeedData,
  subscribeToArticles,
  getTranslation,
  hasPublishedTranslation,
} from '@/lib/services/articleService';
import { langPath } from '@/lib/seo';

const ALL = '__all__';

const STATUS_COLORS = {
  published: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
  draft: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
  missing: 'border-zinc-600/50 bg-zinc-700/20 text-muted-km',
};
const STATUS_ICONS = {
  published: CheckCircle2,
  draft: AlertCircle,
  missing: Circle,
};

function StatusBadge({ status }) {
  const Icon = STATUS_ICONS[status] || Circle;
  return (
    <span
      className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
        STATUS_COLORS[status] || STATUS_COLORS.missing
      }`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

export default function AdminArticlesPage() {
  const [, setTick] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [filterCat, setFilterCat] = useState(ALL);
  const [filterNe, setFilterNe] = useState(ALL);
  const [filterEn, setFilterEn] = useState(ALL);
  const [q, setQ] = useState('');
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const unsub = subscribeToArticles(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  const articles = hydrated ? listAllArticles() : [];
  const overlayPresent = hydrated && hasOverlay();

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return articles.filter((a) => {
      if (filterCat !== ALL && a.category !== filterCat) return false;
      const ne = a.translations?.ne?.publishStatus || 'missing';
      const en = a.translations?.en?.publishStatus || 'missing';
      if (filterNe !== ALL && ne !== filterNe) return false;
      if (filterEn !== ALL && en !== filterEn) return false;
      if (term) {
        const haystack = [
          a.translations?.ne?.title,
          a.translations?.en?.title,
          a.translations?.ne?.slug,
          a.translations?.en?.slug,
          a.author,
          a.id,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [articles, filterCat, filterNe, filterEn, q]);

  const onResetSeed = () => {
    if (!window.confirm('Reset all admin edits and restore seed content?\n\nThis clears localStorage overlay (created/edited/deleted articles) and is irreversible for this browser.')) return;
    setResetting(true);
    resetSeedData();
    setTimeout(() => setResetting(false), 250);
  };

  return (
    <div className="min-h-screen bg-navy text-[#F3F4F6]">
      {/* Top bar */}
      <div className="border-b border-gold-soft bg-navy-deep">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">
          <div className="flex items-center gap-3 md:gap-4">
            <Link href="/ne" className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs">
              <ArrowLeft className="h-3 w-3" /> Public site
            </Link>
            <span className="h-5 w-px bg-gold-soft" />
            <Link href="/admin" className="text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs">
              Dashboard
            </Link>
            <span className="h-5 w-px bg-gold-soft" />
            <h1 className="font-serif text-base font-bold md:text-xl">Article Manager</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-gold-soft bg-[#BF9B30]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold md:text-[10px]">
              Prototype · localStorage
            </span>
            <button
              type="button"
              onClick={onResetSeed}
              disabled={!overlayPresent || resetting}
              className="inline-flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
              title={overlayPresent ? 'Reset demo content to seed' : 'No overlay edits to reset'}
            >
              <RefreshCw className={`h-3 w-3 ${resetting ? 'animate-spin' : ''}`} /> Reset to seed
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-6 md:py-8">
        {/* Header & actions */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">{filtered.length} article{filtered.length === 1 ? '' : 's'} {q || filterCat !== ALL || filterNe !== ALL || filterEn !== ALL ? 'shown' : 'total'}</div>
            <h2 className="mt-1 font-serif text-2xl font-bold md:text-3xl">All articles</h2>
            <p className="mt-1 text-sm text-muted-km">
              NE and EN are tracked as independent translations. Only translations with status “published” appear on the public site.
            </p>
          </div>
          <Link href="/admin/articles/new" className="btn-gold inline-flex items-center gap-2 px-4 py-2 text-xs">
            <Plus className="h-3.5 w-3.5" /> New article
          </Link>
        </div>

        {overlayPresent && (
          <div className="mt-4 flex items-start gap-3 border border-gold-soft bg-navy-card p-3 text-xs text-secondary">
            <Database className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" />
            <span>
              You have unsaved (or saved-locally) edits stored in this browser’s
              localStorage. Use <span className="text-gold">“Reset to seed”</span> at any time to restore the original demo content.
            </span>
          </div>
        )}

        {/* Filters */}
        <div className="mt-6 grid gap-3 md:grid-cols-[2fr_repeat(3,_1fr)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-km" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, slug, author or id"
              className="focus-gold w-full border border-gold-soft bg-navy-deep py-2 pl-9 pr-3 text-sm text-[#F3F4F6]"
            />
          </div>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
          >
            <option value={ALL}>All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.labels.en}
              </option>
            ))}
          </select>
          <select
            value={filterNe}
            onChange={(e) => setFilterNe(e.target.value)}
            className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
          >
            <option value={ALL}>NE: any status</option>
            <option value="published">NE: published</option>
            <option value="draft">NE: draft</option>
            <option value="missing">NE: missing</option>
          </select>
          <select
            value={filterEn}
            onChange={(e) => setFilterEn(e.target.value)}
            className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
          >
            <option value={ALL}>EN: any status</option>
            <option value="published">EN: published</option>
            <option value="draft">EN: draft</option>
            <option value="missing">EN: missing</option>
          </select>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto border border-gold-soft bg-navy-card">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b border-gold-soft text-left text-[10px] uppercase tracking-[0.2em] text-gold">
                <th className="px-4 py-3">Article</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">NE</th>
                <th className="px-4 py-3">EN</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!hydrated && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-km">
                    Loading…
                  </td>
                </tr>
              )}
              {hydrated && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-km">
                    No articles match the current filters.
                  </td>
                </tr>
              )}
              {filtered.map((a) => {
                const ne = getTranslation(a, 'ne');
                const en = getTranslation(a, 'en');
                const cat = CATEGORIES.find((c) => c.slug === a.category);
                const title = ne?.title || en?.title || '(untitled)';
                const liveLang = hasPublishedTranslation(a, 'ne')
                  ? 'ne'
                  : hasPublishedTranslation(a, 'en')
                  ? 'en'
                  : null;
                const liveSlug = liveLang ? a.translations[liveLang].slug : null;
                return (
                  <tr key={a.id} className="border-b border-gold-soft/50 last:border-0 hover:bg-navy-elev">
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-2">
                        {a.isFeatured && (
                          <Star className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" fill="currentColor" strokeWidth={0} />
                        )}
                        {a.isBreaking && (
                          <Flame className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
                        )}
                        <div className="min-w-0">
                          <div className="line-clamp-1 max-w-md font-medium text-[#F3F4F6]">{title}</div>
                          <div className="mt-0.5 truncate text-[11px] text-muted-km">{a.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {cat ? (
                        <span className="bg-gold/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-gold">
                          {cat.labels.en}
                        </span>
                      ) : (
                        <span className="text-muted-km">{a.category}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={ne?.publishStatus || 'missing'} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={en?.publishStatus || 'missing'} />
                    </td>
                    <td className="px-4 py-3 text-secondary">{a.author || '—'}</td>
                    <td className="px-4 py-3 text-muted-km text-[11px]">
                      {a.updatedAt ? new Date(a.updatedAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3 text-xs">
                        <Link
                          href={`/admin/articles/${a.id}/edit`}
                          className="inline-flex items-center gap-1 text-gold hover:underline"
                        >
                          <PenSquare className="h-3.5 w-3.5" /> Edit
                        </Link>
                        {liveLang && liveSlug && (
                          <a
                            href={langPath(liveLang, `articles/${liveSlug}`)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-secondary hover:text-gold"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
