'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  Save,
  Send,
  CornerUpLeft,
  AlertCircle,
  CheckCircle2,
  Trash2,
  ArrowLeft,
  Search,
  X,
  Link2,
  Globe,
  Power,
  Flame,
} from 'lucide-react';
import DateTimePicker from '@/components/admin/DateTimePicker';
import {
  BREAKING_LABELS,
  blankTranslation,
  createBlankBreakingNews,
  deleteBreakingNews,
  getBreakingNewsById,
  saveBreakingNews,
  setTranslationStatus,
  validateBreakingNews,
} from '@/lib/services/breakingNewsService';
import {
  listAllArticles,
  hasPublishedTranslation,
  getTranslation,
} from '@/lib/services/articleService';

const LANG_LABEL = { ne: 'नेपाली · Nepali', en: 'English' };

function StatusPill({ status }) {
  const map = {
    published: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
    draft: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
    missing: 'border-zinc-600/50 bg-zinc-700/20 text-muted-km',
  };
  const label = { published: 'Live', draft: 'Draft', missing: 'Empty' };
  return (
    <span
      className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${map[status] || map.missing}`}
    >
      {label[status] || status}
    </span>
  );
}

function Field({ label, error, hint, children, required }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold uppercase tracking-[0.2em] text-gold">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </label>
      {children}
      {hint && !error && (
        <div className="mt-1 text-[11px] text-muted-km">{hint}</div>
      )}
      {error && (
        <div className="mt-1 flex items-center gap-1 text-[11px] text-red-400">
          <AlertCircle className="h-3 w-3" /> {error}
        </div>
      )}
    </div>
  );
}

function Section({ icon: Icon, eyebrow, title, description, children }) {
  return (
    <section className="border border-gold-soft bg-navy-card">
      <header className="border-b border-gold-soft px-5 py-4">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center border border-gold-soft bg-navy-deep text-gold">
              <Icon className="h-4 w-4" />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h2 className="font-serif text-lg font-bold text-[#F3F4F6]">{title}</h2>
            {description && (
              <p className="mt-1 text-xs text-muted-km md:text-sm">{description}</p>
            )}
          </div>
        </div>
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

function LinkedArticlePicker({ value, onChange }) {
  const [q, setQ] = useState('');
  const articles = listAllArticles();
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return articles.filter((a) => {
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
  }, [q, articles]);

  const selected = value ? articles.find((a) => a.id === value) : null;

  return (
    <div className="space-y-2">
      {selected ? (
        <div className="flex items-start gap-2 border border-gold-soft bg-navy-deep p-2.5">
          <div className="min-w-0 flex-1">
            <div className="line-clamp-1 text-sm text-[#F3F4F6]">
              {selected.translations?.ne?.title ||
                selected.translations?.en?.title ||
                '(untitled)'}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-km">
              <span className="bg-gold/15 px-1.5 py-0.5 font-bold uppercase tracking-wide text-gold">
                {selected.category}
              </span>
              <StatusPill
                status={selected.translations?.ne?.publishStatus || 'missing'}
              />
              <span className="text-[10px]">NE</span>
              <StatusPill
                status={selected.translations?.en?.publishStatus || 'missing'}
              />
              <span className="text-[10px]">EN</span>
              {(!hasPublishedTranslation(selected, 'ne') ||
                !hasPublishedTranslation(selected, 'en')) && (
                <span className="ml-1 inline-flex items-center gap-1 text-amber-400">
                  <AlertCircle className="h-3 w-3" />
                  Link will be hidden in{' '}
                  {[
                    !hasPublishedTranslation(selected, 'ne') && 'NE',
                    !hasPublishedTranslation(selected, 'en') && 'EN',
                  ]
                    .filter(Boolean)
                    .join(' & ')}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="border border-red-500/40 bg-red-500/10 p-1 text-red-400 hover:bg-red-500/20"
            aria-label="Remove linked article"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-km" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search articles to link…"
          className="focus-gold w-full border border-gold-soft bg-navy-deep py-2 pl-9 pr-3 text-sm text-[#F3F4F6]"
        />
      </div>
      <div className="max-h-[220px] overflow-y-auto border border-gold-soft bg-navy-deep">
        {filtered.length === 0 && (
          <div className="px-3 py-6 text-center text-xs text-muted-km">
            No articles match.
          </div>
        )}
        {filtered.map((a) => {
          const ne = a.translations?.ne?.publishStatus || 'missing';
          const en = a.translations?.en?.publishStatus || 'missing';
          const title =
            a.translations?.ne?.title ||
            a.translations?.en?.title ||
            '(untitled)';
          const active = a.id === value;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => onChange(a.id)}
              className={`flex w-full items-start gap-3 border-b border-gold-soft/40 px-3 py-2 text-left last:border-0 hover:bg-navy-card ${active ? 'bg-navy-card' : ''}`}
            >
              <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center border border-gold-soft">
                {active && <span className="h-2 w-2 bg-gold" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="line-clamp-1 text-sm text-[#F3F4F6]">{title}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-muted-km">
                  <span className="bg-gold/15 px-1.5 py-0.5 font-bold uppercase tracking-wide text-gold">
                    {a.category}
                  </span>
                  <StatusPill status={ne} />
                  <span>NE</span>
                  <StatusPill status={en} />
                  <span>EN</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-km">
        Optional. Links must point to a published translation in the same
        language. If the article isn’t published in NE or EN, the breaking
        item still appears but the link is hidden in that language.
      </p>
    </div>
  );
}

export default function BreakingNewsForm({ itemId, mode = 'edit' }) {
  const router = useRouter();
  const [draft, setDraft] = useState(null);
  const [activeLang, setActiveLang] = useState('ne');
  const [errors, setErrors] = useState({ item: [], ne: {}, en: {} });
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (mode === 'create') {
      setDraft(createBlankBreakingNews());
      return;
    }
    const found = getBreakingNewsById(itemId);
    if (found) {
      const next = JSON.parse(JSON.stringify(found));
      next.translations = next.translations || {};
      next.translations.ne = next.translations.ne || blankTranslation();
      next.translations.en = next.translations.en || blankTranslation();
      setDraft(next);
    } else {
      setDraft(null);
    }
  }, [itemId, mode]);

  const liveErrors = useMemo(() => {
    if (!draft) return { item: [], ne: {}, en: {} };
    return validateBreakingNews(draft).errors;
  }, [draft]);

  if (!draft) {
    if (mode === 'edit') {
      return (
        <div className="mx-auto max-w-3xl px-6 py-12 text-secondary">
          Breaking item not found.{' '}
          <Link href="/admin/breaking-news" className="text-gold hover:underline">
            Back to list
          </Link>
        </div>
      );
    }
    return null;
  }

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const setTr = (lang, patch) =>
    setDraft((d) => ({
      ...d,
      translations: {
        ...d.translations,
        [lang]: { ...d.translations[lang], ...patch },
      },
    }));

  const onSave = ({ silent = false } = {}) => {
    setSaving(true);
    try {
      const cleaned = JSON.parse(JSON.stringify(draft));
      saveBreakingNews(cleaned);
      setErrors({ item: [], ne: {}, en: {} });
      setSavedAt(new Date());
      if (mode === 'create' && !silent) {
        router.push(`/admin/breaking-news/${cleaned.id}/edit`);
      }
      return cleaned;
    } catch (err) {
      if (err.validation) setErrors(err.validation);
      else if (!silent) alert(err.message || 'Save failed');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const onTogglePublish = (lang) => {
    const saved = onSave({ silent: true });
    if (!saved) return;
    const tr = saved.translations[lang];
    const next = tr.publishStatus === 'published' ? 'draft' : 'published';
    try {
      const updated = setTranslationStatus(saved.id, lang, next);
      setDraft(updated);
      setErrors({ item: [], ne: {}, en: {} });
      setSavedAt(new Date());
    } catch (err) {
      if (err.validation) {
        setErrors(err.validation);
        if (Object.keys(err.validation[lang] || {}).length > 0)
          setActiveLang(lang);
      } else alert(err.message || 'Could not change publish status.');
    }
  };

  const onDelete = () => {
    deleteBreakingNews(draft.id);
    router.push('/admin/breaking-news');
  };

  const t = draft.translations[activeLang];
  const langErr = errors[activeLang] || {};
  const itemErrors = errors.item || [];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-32 pt-6 md:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href="/admin/breaking-news"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold"
        >
          <ArrowLeft className="h-3 w-3" /> Back to breaking list
        </Link>
        {savedAt && (
          <span className="flex items-center gap-1 text-[11px] text-emerald-400">
            <CheckCircle2 className="h-3 w-3" /> Saved {savedAt.toLocaleTimeString()}
          </span>
        )}
      </div>

      <div className="mb-6">
        <div className="eyebrow">{mode === 'create' ? 'New breaking item' : 'Edit breaking item'}</div>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-2xl font-bold text-[#F3F4F6] md:text-3xl">
            {draft.translations.ne?.title ||
              draft.translations.en?.title ||
              'Untitled breaking item'}
          </h1>
          <span
            className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${draft.isActive ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' : 'border-zinc-600/50 bg-zinc-700/20 text-muted-km'}`}
          >
            <Power className="h-3 w-3" /> {draft.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-km md:text-sm">
          Breaking items control the breaking news strip. They can link to an
          article, an external URL, or stand alone as short updates.
        </p>
      </div>

      {itemErrors.length > 0 && (
        <div className="mb-4 border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <div className="mb-1 flex items-center gap-2 font-bold">
            <AlertCircle className="h-4 w-4" /> Fix the following before saving
          </div>
          <ul className="list-disc pl-6 text-xs">
            {itemErrors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-6">
        {/* 1. Setup */}
        <Section
          icon={Flame}
          eyebrow="Step 1"
          title="Setup"
          description="Label, schedule and priority for this breaking item."
        >
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="Label" required>
              <select
                value={draft.label}
                onChange={(e) => set({ label: e.target.value })}
                className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
              >
                {BREAKING_LABELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Priority"
              hint="Higher number appears first in the strip."
            >
              <input
                type="number"
                value={draft.priority ?? 0}
                onChange={(e) =>
                  set({ priority: parseInt(e.target.value, 10) || 0 })
                }
                className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
              />
            </Field>
            <Field
              label="Active"
              hint="Inactive items never appear publicly, in any language."
            >
              <button
                type="button"
                onClick={() => set({ isActive: !draft.isActive })}
                className={`inline-flex w-full items-center justify-center gap-2 border px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] ${draft.isActive ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-400' : 'border-zinc-500/50 bg-zinc-700/20 text-secondary'}`}
              >
                <Power className="h-3.5 w-3.5" />{' '}
                {draft.isActive ? 'Active' : 'Inactive'}
              </button>
            </Field>
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Field label="Starts at" required>
              <DateTimePicker
                value={draft.startsAt}
                onChange={(iso) => set({ startsAt: iso })}
              />
            </Field>
            <Field
              label="Ends at"
              hint="Optional. Leave blank for an open-ended item."
            >
              <DateTimePicker
                value={draft.endsAt || ''}
                onChange={(iso) => set({ endsAt: iso })}
              />
            </Field>
          </div>
        </Section>

        {/* 2. Link target */}
        <Section
          icon={Link2}
          eyebrow="Step 2"
          title="Link target"
          description="Optional. Either link to one of our articles or to an external URL. If both are set, the article link wins when published in that language."
        >
          <div className="grid gap-5">
            <div>
              <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
                Linked article
              </div>
              <LinkedArticlePicker
                value={draft.linkedArticleId}
                onChange={(id) => set({ linkedArticleId: id })}
              />
            </div>
            <Field
              label="External URL"
              hint="Used when no article is linked, or when the article isn’t published in a language. Must start with http:// or https://."
              error={
                errors.item?.find((e) =>
                  e.toLowerCase().includes('external url')
                ) || null
              }
            >
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-km" />
                <input
                  type="url"
                  value={draft.externalUrl || ''}
                  onChange={(e) => set({ externalUrl: e.target.value })}
                  placeholder="https://…"
                  className="focus-gold w-full border border-gold-soft bg-navy-deep py-2 pl-9 pr-3 text-sm text-[#F3F4F6]"
                />
              </div>
            </Field>
          </div>
        </Section>

        {/* 3 / 4. Content tabs */}
        <section className="border border-gold-soft bg-navy-card">
          <header className="border-b border-gold-soft px-5 py-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center border border-gold-soft bg-navy-deep text-gold">
                <span className="font-serif text-sm font-bold">
                  {activeLang === 'ne' ? 'ने' : 'En'}
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="eyebrow">Steps 3 &amp; 4</div>
                <h2 className="font-serif text-lg font-bold text-[#F3F4F6]">
                  Bilingual content
                </h2>
                <p className="mt-1 text-xs text-muted-km md:text-sm">
                  Each language is published independently — just like articles.
                </p>
              </div>
            </div>
            <div
              className="mt-4 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Language"
            >
              {['ne', 'en'].map((l) => {
                const active = l === activeLang;
                const status = draft.translations[l]?.publishStatus || 'missing';
                return (
                  <button
                    key={l}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveLang(l)}
                    className={`flex items-center gap-2 border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${active ? 'border-gold bg-gold/10 text-gold' : 'border-gold-soft bg-navy-deep text-secondary hover:text-gold'}`}
                  >
                    {LANG_LABEL[l]}
                    <StatusPill status={status} />
                  </button>
                );
              })}
            </div>
          </header>
          <div className="p-5" lang={activeLang}>
            <div className="grid gap-5">
              <Field
                label={activeLang === 'ne' ? 'शीर्षक · Title' : 'Title'}
                required={t.publishStatus === 'published'}
                error={langErr.title}
              >
                <input
                  type="text"
                  value={t.title || ''}
                  onChange={(e) => setTr(activeLang, { title: e.target.value })}
                  placeholder={
                    activeLang === 'ne'
                      ? 'एक वाक्यमा अद्यावधिक…'
                      : 'One-line update…'
                  }
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6] md:text-base"
                />
              </Field>
              <Field
                label={
                  activeLang === 'ne'
                    ? 'सारांश · Summary'
                    : 'Summary'
                }
                hint="Optional but recommended — shown beneath the title on desktop."
              >
                <input
                  type="text"
                  value={t.summary || ''}
                  onChange={(e) =>
                    setTr(activeLang, { summary: e.target.value })
                  }
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
                />
              </Field>
              <Field
                label="Link label"
                hint="Optional. Defaults to “Read” in EN, “पढ्नुहोस्” in NE."
              >
                <input
                  type="text"
                  value={t.linkLabel || ''}
                  onChange={(e) =>
                    setTr(activeLang, { linkLabel: e.target.value })
                  }
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
                />
              </Field>
              <Field
                label="Status for this language"
                hint="‘Published’ makes the item visible in this language. ‘Draft’ keeps it private. ‘Empty’ means no translation yet."
              >
                <select
                  value={t.publishStatus || 'missing'}
                  onChange={(e) =>
                    setTr(activeLang, { publishStatus: e.target.value })
                  }
                  className="focus-gold border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
                >
                  <option value="missing">Empty — no translation yet</option>
                  <option value="draft">Draft — saved, not visible</option>
                  <option value="published">Published — live in this language</option>
                </select>
              </Field>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky bar */}
      <div className="sticky bottom-4 z-20 mt-8">
        <div className="mx-auto max-w-5xl border border-gold bg-navy-deep/95 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur md:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSave()}
              disabled={saving}
              className="inline-flex items-center gap-2 border border-gold-soft bg-navy-card px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-secondary hover:text-gold disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save draft'}
            </button>
            {['ne', 'en'].map((l) => {
              const tr = draft.translations[l] || blankTranslation();
              const isPub = tr.publishStatus === 'published';
              return (
                <button
                  key={l}
                  type="button"
                  onClick={() => onTogglePublish(l)}
                  className={`inline-flex items-center gap-1.5 border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] ${isPub ? 'border-amber-500/60 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20' : 'border-emerald-500/60 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}
                >
                  {isPub ? (
                    <>
                      <CornerUpLeft className="h-3.5 w-3.5" /> Unpublish {l.toUpperCase()}
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" /> Publish {l.toUpperCase()}
                    </>
                  )}
                </button>
              );
            })}
            <div className="ml-auto flex items-center gap-2">
              {mode === 'edit' && (
                confirmDelete ? (
                  <>
                    <span className="text-[11px] text-red-300">Delete this item?</span>
                    <button
                      type="button"
                      onClick={onDelete}
                      className="border border-red-500/60 bg-red-500/20 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-300 hover:bg-red-500/30"
                    >
                      Yes, delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-2 text-[11px] text-secondary hover:text-gold"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 border border-red-500/40 bg-transparent px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
