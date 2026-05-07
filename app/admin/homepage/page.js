'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Circle,
  Eye,
  Save,
  Trash2,
  Star,
  Newspaper,
  Layers,
  Search,
  AlertTriangle,
  Globe2,
  Plus,
  GripVertical,
} from 'lucide-react';
import {
  listAllArticles,
  hasPublishedTranslation,
  getTranslation,
} from '@/lib/services/articleService';
import {
  getHomepageConfig,
  saveHomepageConfig,
  resetHomepageConfig,
  hasHomepageOverlay,
  subscribeToHomepage,
  resolveHomepage,
  inspectReference,
  SEED_HOMEPAGE_CONFIG,
  SECTION_KEYS,
  SECTION_LABELS,
} from '@/lib/services/homepageService';
import { CATEGORIES } from '@/lib/categories';
import { langPath } from '@/lib/seo';

const CATEGORY_LABEL = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c.labels.en])
);

function StatusDot({ status }) {
  const map = {
    published: { Icon: CheckCircle2, cls: 'text-emerald-400' },
    draft: { Icon: AlertCircle, cls: 'text-amber-400' },
    missing: { Icon: Circle, cls: 'text-muted-km' },
  };
  const { Icon, cls } = map[status] || map.missing;
  return <Icon className={`h-3 w-3 ${cls}`} />;
}

function LangChip({ label, status }) {
  const tone = {
    published: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
    draft: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
    missing: 'border-zinc-600/50 bg-zinc-700/20 text-muted-km',
  }[status] || 'border-zinc-600/50 bg-zinc-700/20 text-muted-km';
  return (
    <span className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${tone}`}>
      <StatusDot status={status} /> {label}
    </span>
  );
}

function ArticleSummary({ id }) {
  const info = inspectReference(id);
  if (!id) {
    return <span className="text-muted-km">— No story selected —</span>;
  }
  if (!info.ok) {
    return (
      <span className="text-amber-400 text-xs">
        <AlertTriangle className="mr-1 inline h-3 w-3" /> Article id not found ({id})
      </span>
    );
  }
  return (
    <div className="min-w-0">
      <div className="line-clamp-1 text-sm text-[#F3F4F6]">{info.title}</div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-muted-km">
        <span className="bg-gold/15 px-1.5 py-0.5 font-bold uppercase tracking-wide text-gold">
          {CATEGORY_LABEL[info.category] || info.category}
        </span>
        <LangChip label="NE" status={info.neStatus} />
        <LangChip label="EN" status={info.enStatus} />
        {(!info.visibleNe || !info.visibleEn) && (
          <span className="ml-1 inline-flex items-center gap-1 text-amber-400">
            <AlertTriangle className="h-3 w-3" />
            Hidden in {[!info.visibleNe && 'NE', !info.visibleEn && 'EN'].filter(Boolean).join(' & ')}
          </span>
        )}
      </div>
    </div>
  );
}

function StoryPicker({ value, onChange, articles, excludeIds = [], placeholder = 'Choose a story…' }) {
  const [q, setQ] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return articles
      .filter((a) => !excludeIds.includes(a.id) || a.id === value)
      .filter((a) => (featuredOnly ? !!a.isFeatured : true))
      .filter((a) => {
        if (!term) return true;
        const blob = [
          a.translations?.ne?.title,
          a.translations?.en?.title,
          a.author,
          a.id,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return blob.includes(term);
      });
  }, [q, articles, excludeIds, value, featuredOnly]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-km" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="focus-gold w-full border border-gold-soft bg-navy-deep py-2 pl-9 pr-3 text-sm text-[#F3F4F6]"
          />
        </div>
        <button
          type="button"
          onClick={() => setFeaturedOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.2em] ${
            featuredOnly
              ? 'border-gold bg-gold/10 text-gold'
              : 'border-gold-soft bg-navy-deep text-secondary hover:text-gold'
          }`}
          aria-pressed={featuredOnly}
          title="Show only stories marked as Featured in the article editor"
        >
          <Star
            className="h-3 w-3"
            fill={featuredOnly ? 'currentColor' : 'none'}
            strokeWidth={featuredOnly ? 0 : 2}
          />
          Featured only
        </button>
      </div>
      <div className="max-h-[260px] overflow-y-auto border border-gold-soft bg-navy-deep">
        {filtered.length === 0 && (
          <div className="px-3 py-6 text-center text-xs text-muted-km">
            {featuredOnly ? 'No Featured stories match.' : 'No articles match.'}
          </div>
        )}
        {filtered.map((a) => {
          const ne = a.translations?.ne?.publishStatus || 'missing';
          const en = a.translations?.en?.publishStatus || 'missing';
          const cat = CATEGORY_LABEL[a.category] || a.category;
          const title = a.translations?.ne?.title || a.translations?.en?.title || '(untitled)';
          const active = a.id === value;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => onChange?.(a.id)}
              className={`flex w-full items-start gap-3 border-b border-gold-soft/40 px-3 py-2 text-left last:border-0 hover:bg-navy-card ${
                active ? 'bg-navy-card' : ''
              }`}
            >
              <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center border border-gold-soft">
                {active && <span className="h-2 w-2 bg-gold" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {a.isFeatured && (
                    <Star
                      className="h-3 w-3 flex-shrink-0 text-gold"
                      fill="currentColor"
                      strokeWidth={0}
                      aria-label="Featured"
                    />
                  )}
                  <div className="line-clamp-1 text-sm text-[#F3F4F6]">{title}</div>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-muted-km">
                  <span className="bg-gold/15 px-1.5 py-0.5 font-bold uppercase tracking-wide text-gold">{cat}</span>
                  <LangChip label="NE" status={ne} />
                  <LangChip label="EN" status={en} />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PreviewColumn({ lang, config }) {
  const r = resolveHomepage(lang, config);
  return (
    <div className="border border-gold-soft bg-navy-deep p-4">
      <div className="mb-3 flex items-center gap-2">
        <Globe2 className="h-3.5 w-3.5 text-gold" />
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
          {lang === 'ne' ? '/ne preview' : '/en preview'}
        </span>
      </div>

      <div className="space-y-3">
        <div className="border border-gold-soft p-2">
          <div className="text-[10px] uppercase tracking-[0.2em] text-secondary">Hero</div>
          {r.hero ? (
            <div className="mt-1 text-sm text-[#F3F4F6] line-clamp-2">
              {getTranslation(r.hero, lang)?.title || '(no title)'}
            </div>
          ) : (
            <div className="mt-1 text-xs text-muted-km">No published article available.</div>
          )}
        </div>

        <div className="border border-gold-soft p-2">
          <div className="text-[10px] uppercase tracking-[0.2em] text-secondary">
            Secondary stories ({r.secondaries.length})
          </div>
          <ul className="mt-1 space-y-0.5 text-xs text-secondary">
            {r.secondaries.map((a) => (
              <li key={a.id} className="line-clamp-1">
                · {getTranslation(a, lang)?.title}
              </li>
            ))}
            {r.secondaries.length === 0 && <li className="text-muted-km">—</li>}
          </ul>
        </div>

        {r.sections.map((s) => (
          <div key={s.key} className="border border-gold-soft p-2">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-secondary">
              <span>{SECTION_LABELS[s.key]?.[lang] || s.key}</span>
              {s.type === 'articles' && <span>{s.items.length}</span>}
            </div>
            {s.type === 'articles' ? (
              <ul className="mt-1 space-y-0.5 text-xs text-secondary">
                {s.items.map((a) => (
                  <li key={a.id} className="line-clamp-1">
                    · {getTranslation(a, lang)?.title}
                  </li>
                ))}
                {s.items.length === 0 && <li className="text-muted-km">—</li>}
              </ul>
            ) : (
              <div className="mt-1 text-[11px] text-muted-km">Static block</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminHomepagePage() {
  const [, setTick] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState(null);
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => {
    setHydrated(true);
    setDraft(getHomepageConfig());
    const unsub = subscribeToHomepage(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  const articles = hydrated ? listAllArticles() : [];

  if (!hydrated || !draft) {
    return <div className="min-h-screen bg-navy" />;
  }

  const overlayPresent = hasHomepageOverlay();

  // ── Mutators ──────────────────────────────────────────────
  const setField = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const setEnabled = (key, on) =>
    setDraft((d) => ({
      ...d,
      enabledSections: { ...d.enabledSections, [key]: !!on },
    }));
  const setLimit = (key, n) =>
    setDraft((d) => ({
      ...d,
      categorySectionLimits: { ...d.categorySectionLimits, [key]: Math.max(1, Math.min(12, Number(n) || 0)) },
    }));
  const moveSection = (idx, dir) =>
    setDraft((d) => {
      const order = [...d.sectionOrder];
      const j = idx + dir;
      if (j < 0 || j >= order.length) return d;
      [order[idx], order[j]] = [order[j], order[idx]];
      return { ...d, sectionOrder: order };
    });
  const addSecondary = (id) => {
    if (!id) return;
    setDraft((d) =>
      d.secondaryFeaturedArticleIds.includes(id)
        ? d
        : { ...d, secondaryFeaturedArticleIds: [...d.secondaryFeaturedArticleIds, id] }
    );
  };
  const removeSecondary = (id) =>
    setDraft((d) => ({
      ...d,
      secondaryFeaturedArticleIds: d.secondaryFeaturedArticleIds.filter((x) => x !== id),
    }));
  const moveSecondary = (idx, dir) =>
    setDraft((d) => {
      const list = [...d.secondaryFeaturedArticleIds];
      const j = idx + dir;
      if (j < 0 || j >= list.length) return d;
      [list[idx], list[j]] = [list[j], list[idx]];
      return { ...d, secondaryFeaturedArticleIds: list };
    });

  // ── Persistence ───────────────────────────────────────────
  const onSave = () => {
    saveHomepageConfig(draft);
    setSavedAt(new Date());
  };
  const onReset = () => {
    if (!window.confirm('Reset homepage curation to default? This clears the localStorage overlay.')) return;
    resetHomepageConfig();
    setDraft(getHomepageConfig());
    setSavedAt(null);
  };

  const heroInfo = inspectReference(draft.featuredArticleId);
  const heroWarn = heroInfo.ok && (!heroInfo.visibleNe || !heroInfo.visibleEn);

  return (
    <div className="min-h-screen bg-navy text-[#F3F4F6]">
      {/* Top bar */}
      <div className="border-b border-gold-soft bg-navy-deep">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">
          <div className="flex flex-wrap items-center gap-3 md:gap-4">
            <Link href="/admin" className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs">
              <ArrowLeft className="h-3 w-3" /> Dashboard
            </Link>
            <span className="h-5 w-px bg-gold-soft" />
            <h1 className="font-serif text-base font-bold md:text-xl">Homepage curation</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-gold-soft bg-[#BF9B30]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold md:text-[10px]">
              Prototype · localStorage
            </span>
            <button
              type="button"
              onClick={onReset}
              disabled={!overlayPresent}
              className="inline-flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCw className="h-3 w-3" /> Reset to default
            </button>
            <button
              type="button"
              onClick={onSave}
              className="btn-gold inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <Save className="h-3.5 w-3.5" /> Save curation
            </button>
          </div>
        </div>
        {savedAt && (
          <div className="border-t border-gold-soft bg-navy-card px-4 py-1.5 text-center text-[11px] text-emerald-400 md:px-6">
            <CheckCircle2 className="mr-1 inline h-3 w-3" /> Saved {savedAt.toLocaleTimeString()}
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 md:px-6 md:py-8 lg:grid-cols-[1fr_360px]">
        {/* ── Left: curation controls ─────────────────────── */}
        <div className="space-y-6">
          {/* Main story */}
          <section className="border border-gold-soft bg-navy-card">
            <header className="border-b border-gold-soft px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center border border-gold-soft bg-navy-deep text-gold">
                  <Star className="h-4 w-4" />
                </span>
                <div>
                  <div className="eyebrow">Step 1</div>
                  <h2 className="font-serif text-lg font-bold">Main story</h2>
                  <p className="mt-1 text-xs text-muted-km md:text-sm">
                    The featured hero at the top of the homepage. If a language has no published translation, the homepage automatically falls back to the latest published story for that language.
                  </p>
                </div>
              </div>
            </header>
            <div className="p-5">
              <div className="mb-4 border border-gold-soft bg-navy-deep p-3">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Currently featured</div>
                <div className="mt-1.5"><ArticleSummary id={draft.featuredArticleId} /></div>
                {heroWarn && (
                  <div className="mt-2 flex items-start gap-2 text-[11px] text-amber-400">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
                    <span>
                      This story will not appear on the {!heroInfo.visibleNe ? 'Nepali' : 'English'} homepage until {!heroInfo.visibleNe ? 'Nepali' : 'English'} is published. Readers see the latest published fallback instead.
                    </span>
                  </div>
                )}
              </div>
              <StoryPicker
                value={draft.featuredArticleId}
                onChange={(id) => setField({ featuredArticleId: id })}
                articles={articles}
                placeholder="Search to change the featured story…"
              />
            </div>
          </section>

          {/* Secondary stories */}
          <section className="border border-gold-soft bg-navy-card">
            <header className="border-b border-gold-soft px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center border border-gold-soft bg-navy-deep text-gold">
                  <Newspaper className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="eyebrow">Step 2</div>
                  <h2 className="font-serif text-lg font-bold">Secondary stories</h2>
                  <p className="mt-1 text-xs text-muted-km md:text-sm">
                    A row of supporting stories below the hero. Empty slots are auto-filled with the latest published articles.
                  </p>
                </div>
              </div>
            </header>
            <div className="p-5">
              <div className="mb-4">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Display count</div>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={draft.categorySectionLimits.secondaryStories || 3}
                  onChange={(e) => setLimit('secondaryStories', e.target.value)}
                  className="focus-gold w-24 border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
                />
                <p className="mt-1 text-[11px] text-muted-km">Between 1 and 6 stories.</p>
              </div>

              <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
                Selected ({draft.secondaryFeaturedArticleIds.length})
              </div>
              {draft.secondaryFeaturedArticleIds.length === 0 ? (
                <div className="border border-dashed border-gold-soft bg-navy-deep p-3 text-xs text-muted-km">
                  No manual picks — the homepage will auto-fill from the latest published stories.
                </div>
              ) : (
                <ul className="mb-4 space-y-2">
                  {draft.secondaryFeaturedArticleIds.map((id, idx) => (
                    <li key={id} className="flex items-start gap-3 border border-gold-soft bg-navy-deep p-2.5">
                      <GripVertical className="mt-1 h-4 w-4 flex-shrink-0 text-muted-km" />
                      <div className="min-w-0 flex-1"><ArticleSummary id={id} /></div>
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => moveSecondary(idx, -1)}
                          disabled={idx === 0}
                          className="border border-gold-soft px-1.5 py-0.5 text-secondary hover:text-gold disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSecondary(idx, 1)}
                          disabled={idx === draft.secondaryFeaturedArticleIds.length - 1}
                          className="border border-gold-soft px-1.5 py-0.5 text-secondary hover:text-gold disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSecondary(id)}
                        className="border border-red-500/40 bg-red-500/10 px-2 py-1 text-[11px] text-red-400 hover:bg-red-500/20"
                        aria-label={`Remove ${id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
                <Plus className="mr-1 inline h-3 w-3" /> Add a story
              </div>
              <StoryPicker
                value={null}
                onChange={(id) => addSecondary(id)}
                articles={articles}
                excludeIds={[
                  draft.featuredArticleId,
                  ...draft.secondaryFeaturedArticleIds,
                ].filter(Boolean)}
                placeholder="Search and click to add to secondary stories…"
              />
            </div>
          </section>

          {/* Section toggles + reorder + limits */}
          <section className="border border-gold-soft bg-navy-card">
            <header className="border-b border-gold-soft px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center border border-gold-soft bg-navy-deep text-gold">
                  <Layers className="h-4 w-4" />
                </span>
                <div>
                  <div className="eyebrow">Step 3</div>
                  <h2 className="font-serif text-lg font-bold">Homepage sections</h2>
                  <p className="mt-1 text-xs text-muted-km md:text-sm">
                    Show or hide blocks, reorder them, and choose how many stories appear in each.
                  </p>
                </div>
              </div>
            </header>
            <div className="p-5">
              <ul className="space-y-2">
                {draft.sectionOrder.map((key, idx) => {
                  if (!SECTION_KEYS.includes(key)) return null;
                  const enabled = draft.enabledSections[key] !== false;
                  const hasLimit = ['latestNews', 'national', 'international', 'sports'].includes(key);
                  return (
                    <li key={key} className="flex flex-wrap items-center gap-3 border border-gold-soft bg-navy-deep p-3">
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          className="border border-gold-soft px-1.5 py-0.5 text-secondary hover:text-gold disabled:opacity-30"
                          aria-label={`Move ${key} up`}
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === draft.sectionOrder.length - 1}
                          className="border border-gold-soft px-1.5 py-0.5 text-secondary hover:text-gold disabled:opacity-30"
                          aria-label={`Move ${key} down`}
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                      <label className="flex flex-1 items-center gap-3">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) => setEnabled(key, e.target.checked)}
                          className="accent-[#BF9B30]"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#F3F4F6]">
                            {SECTION_LABELS[key]?.en || key}
                          </div>
                          <div className="text-[11px] text-muted-km">
                            {key === 'editorsDesk'
                              ? 'Promotes the Editor’s Desk page as a story block.'
                              : key === 'facebookPlaceholder'
                              ? 'Facebook-first CTA + newsletter capture (placeholder).'
                              : key === 'featuredHero'
                              ? 'The big hero at the very top.'
                              : key === 'secondaryStories'
                              ? 'The supporting stories grid below the hero.'
                              : `Latest published stories from ${
                                  CATEGORY_LABEL[key] || key
                                }.`}
                          </div>
                        </div>
                      </label>
                      {hasLimit && (
                        <div className="ml-auto flex items-center gap-2">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-secondary">
                            Show
                          </span>
                          <input
                            type="number"
                            min={1}
                            max={12}
                            value={draft.categorySectionLimits[key] || 3}
                            onChange={(e) => setLimit(key, e.target.value)}
                            className="focus-gold w-16 border border-gold-soft bg-navy-card px-2 py-1.5 text-center text-sm text-[#F3F4F6]"
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>

        {/* ── Right: live preview rail ────────────────────── */}
        <aside className="space-y-3 lg:sticky lg:top-4 lg:self-start">
          <div className="border border-gold-soft bg-navy-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="eyebrow">Live preview</div>
              <Link
                href="/ne"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-secondary hover:text-gold"
              >
                <Eye className="h-3 w-3" /> Open /ne
              </Link>
            </div>
            <p className="mt-1 text-[11px] text-muted-km">
              Reflects this draft (not yet saved). Save to apply the changes to the public homepage.
            </p>
          </div>
          <PreviewColumn lang="ne" config={draft} />
          <PreviewColumn lang="en" config={draft} />
        </aside>
      </div>
    </div>
  );
}

// Keep this constant local to the file in case the seed evolves.
export { SEED_HOMEPAGE_CONFIG };
