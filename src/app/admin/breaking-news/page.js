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
  Power,
  PowerOff,
  PenSquare,
  Flame,
  Radio,
  Database,
} from 'lucide-react';
import {
  BREAKING_LABELS,
  hasBreakingOverlay,
  isVisibleForLang,
  listAllBreakingNews,
  resetBreakingNews,
  setBreakingActive,
  subscribeToBreakingNews,
} from '@/lib/services/breakingNewsService';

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

const LABEL_COLOR = {
  Breaking: 'bg-red-700 text-white',
  Developing: 'bg-amber-500 text-zinc-950',
  Live: 'bg-emerald-600 text-white',
  Update: 'bg-gold text-[#0B1120]',
};

function fmt(dt) {
  if (!dt) return '—';
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(dt);
  return m ? `${m[1]} ${m[2]}` : dt;
}

export default function AdminBreakingNewsPage() {
  const [, setTick] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [filterLabel, setFilterLabel] = useState(ALL);
  const [filterActive, setFilterActive] = useState(ALL);
  const [filterNe, setFilterNe] = useState(ALL);
  const [filterEn, setFilterEn] = useState(ALL);
  const [q, setQ] = useState('');

  useEffect(() => {
    setHydrated(true);
    const unsub = subscribeToBreakingNews(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  const items = hydrated ? listAllBreakingNews() : [];
  const overlayPresent = hydrated && hasBreakingOverlay();
  const now = Date.now();

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((it) => {
      if (filterLabel !== ALL && it.label !== filterLabel) return false;
      if (filterActive !== ALL) {
        const want = filterActive === 'active';
        if (!!it.isActive !== want) return false;
      }
      const ne = it.translations?.ne?.publishStatus || 'missing';
      const en = it.translations?.en?.publishStatus || 'missing';
      if (filterNe !== ALL && ne !== filterNe) return false;
      if (filterEn !== ALL && en !== filterEn) return false;
      if (term) {
        const hay = [
          it.translations?.ne?.title,
          it.translations?.en?.title,
          it.id,
          it.label,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [items, filterLabel, filterActive, filterNe, filterEn, q]);

  const onResetSeed = () => {
    if (!window.confirm('Reset all admin edits and restore seed breaking items?')) return;
    resetBreakingNews();
  };

  return (
    <div className="min-h-screen bg-navy text-[#F3F4F6]">
      {/* Top bar */}
      <div className="border-b border-gold-soft bg-navy-deep">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">
          <div className="flex items-center gap-3 md:gap-4">
            <Link href="/admin" className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs">
              <ArrowLeft className="h-3 w-3" /> Dashboard
            </Link>
            <span className="h-5 w-px bg-gold-soft" />
            <h1 className="font-serif text-base font-bold md:text-xl">Breaking news</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-gold-soft bg-[#BF9B30]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold md:text-[10px]">
              Prototype · localStorage
            </span>
            <button
              type="button"
              onClick={onResetSeed}
              disabled={!overlayPresent}
              className="inline-flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCw className="h-3 w-3" /> Reset to seed
            </button>
            <Link href="/admin/breaking-news/new" className="btn-gold inline-flex items-center gap-1.5 px-4 py-2 text-xs">
              <Plus className="h-3.5 w-3.5" /> New breaking item
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-6 md:py-8">
        <div>
          <div className="eyebrow">{filtered.length} item{filtered.length === 1 ? '' : 's'}</div>
          <h2 className="mt-1 font-serif text-2xl font-bold md:text-3xl">All breaking items</h2>
          <p className="mt-1 text-sm text-muted-km">
            Breaking items control the breaking-news strip near the top of the homepage.
            They can link to an article, an external URL, or stand alone as short updates.
            Per-language publishing follows the same rules as articles.
          </p>
        </div>

        {overlayPresent && (
          <div className="mt-4 flex items-start gap-3 border border-gold-soft bg-navy-card p-3 text-xs text-secondary">
            <Database className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" />
            <span>
              Local edits are stored in this browser’s localStorage. Use{' '}
              <span className="text-gold">“Reset to seed”</span> to restore the original demo content.
            </span>
          </div>
        )}

        {/* Filters */}
        <div className="mt-6 grid gap-3 md:grid-cols-[2fr_repeat(4,_1fr)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-km" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title or id"
              className="focus-gold w-full border border-gold-soft bg-navy-deep py-2 pl-9 pr-3 text-sm text-[#F3F4F6]"
            />
          </div>
          <select value={filterLabel} onChange={(e) => setFilterLabel(e.target.value)} className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]">
            <option value={ALL}>All labels</option>
            {BREAKING_LABELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <select value={filterActive} onChange={(e) => setFilterActive(e.target.value)} className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]">
            <option value={ALL}>Any state</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
          <select value={filterNe} onChange={(e) => setFilterNe(e.target.value)} className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]">
            <option value={ALL}>NE: any</option>
            <option value="published">NE: published</option>
            <option value="draft">NE: draft</option>
            <option value="missing">NE: missing</option>
          </select>
          <select value={filterEn} onChange={(e) => setFilterEn(e.target.value)} className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]">
            <option value={ALL}>EN: any</option>
            <option value="published">EN: published</option>
            <option value="draft">EN: draft</option>
            <option value="missing">EN: missing</option>
          </select>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto border border-gold-soft bg-navy-card">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b border-gold-soft text-left text-[10px] uppercase tracking-[0.2em] text-gold">
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Label</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">NE</th>
                <th className="px-4 py-3">EN</th>
                <th className="px-4 py-3">Window</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!hydrated && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-km">
                    Loading…
                  </td>
                </tr>
              )}
              {hydrated && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-km">
                    No breaking items match the current filters.
                  </td>
                </tr>
              )}
              {filtered.map((it) => {
                const ne = it.translations?.ne?.publishStatus || 'missing';
                const en = it.translations?.en?.publishStatus || 'missing';
                const liveNe = isVisibleForLang(it, 'ne', now);
                const liveEn = isVisibleForLang(it, 'en', now);
                return (
                  <tr key={it.id} className="border-b border-gold-soft/50 last:border-0 hover:bg-navy-elev">
                    <td className="px-4 py-3">
                      <div className="line-clamp-1 max-w-md font-medium text-[#F3F4F6]">
                        {it.translations?.ne?.title ||
                          it.translations?.en?.title ||
                          '(untitled)'}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-muted-km">{it.id}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] ${
                          LABEL_COLOR[it.label] || 'bg-gold/15 text-gold'
                        }`}
                      >
                        {it.label === 'Breaking' && <Flame className="h-3 w-3" />}
                        {it.label === 'Live' && <Radio className="h-3 w-3" />}
                        {it.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setBreakingActive(it.id, !it.isActive)}
                        className={`inline-flex items-center gap-1 border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${
                          it.isActive
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                            : 'border-zinc-600/50 bg-zinc-700/20 text-secondary hover:text-gold'
                        }`}
                      >
                        {it.isActive ? <Power className="h-3 w-3" /> : <PowerOff className="h-3 w-3" />}
                        {it.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={ne} />
                        {liveNe && <span className="text-[10px] text-emerald-400">live</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={en} />
                        {liveEn && <span className="text-[10px] text-emerald-400">live</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-muted-km">
                      <div>start: {fmt(it.startsAt)}</div>
                      <div>end: {fmt(it.endsAt)}</div>
                    </td>
                    <td className="px-4 py-3 text-secondary">{it.priority ?? 0}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3 text-xs">
                        <Link
                          href={`/admin/breaking-news/${it.id}/edit`}
                          className="inline-flex items-center gap-1 text-gold hover:underline"
                        >
                          <PenSquare className="h-3.5 w-3.5" /> Edit
                        </Link>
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
