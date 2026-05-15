'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  Facebook,
  Save,
  Eye,
  AlertCircle,
  CheckCircle2,
  Trash2,
  ArrowLeft,
  Star,
  Flame,
  Send,
  CornerUpLeft,
  Copy,
  Check as CheckIcon,
  Link as LinkIcon,
  Newspaper,
} from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';
import { langPath } from '@/lib/seo';
import {
  blankTranslation,
  createBlankArticle,
  deleteArticle,
  getArticleById,
  hasPublishedTranslation,
  saveArticle,
  setTranslationPublishStatus,
  slugify,
  validateArticle,
  listAllArticles,
} from '@/lib/services/articleService';
import DateTimePicker from '@/components/admin/DateTimePicker';
import HeroImagePicker from '@/components/admin/HeroImagePicker';
import TagInput from '@/components/admin/TagInput';

// =============================================================
// Editorial article editor
//
// Section layout:
//   1. Story Setup
//   2. Hero Image
//   3. Nepali Content (tab)
//   4. English Content (tab)
//   5. Preview & Publish (sticky action bar)
//
// Editor-facing requirements:
//   - Date/time uses friendly pickers; ISO with +05:45 stored.
//   - Hero image is selected from a media library; URL is hidden
//     under an "Advanced" disclosure.
//   - Tags are chips, not comma-separated strings.
//   - Validation messages and helper text are written for editors.
// =============================================================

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
      className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
        map[status] || map.missing
      }`}
    >
      {label[status] || status}
    </span>
  );
}

function Section({ icon: Icon, eyebrow, title, description, children }) {
  return (
    <section className="border border-gold-soft bg-navy-card">
      <header className="border-b border-gold-soft px-5 py-4 md:px-6">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center border border-gold-soft bg-navy-deep text-gold">
              <Icon className="h-4 w-4" />
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h2 className="font-serif text-lg font-bold text-[#F3F4F6] md:text-xl">{title}</h2>
            {description && (
              <p className="mt-1 text-xs text-muted-km md:text-sm">{description}</p>
            )}
          </div>
        </div>
      </header>
      <div className="p-5 md:p-6">{children}</div>
    </section>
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

function CopyButton({ getText, label = 'Copy', okLabel = 'Copied' }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(getText() || '');
          setOk(true);
          setTimeout(() => setOk(false), 1400);
        } catch {
          /* ignore */
        }
      }}
      className="inline-flex items-center gap-1 border border-gold-soft bg-navy-deep px-2 py-1 text-[11px] font-semibold text-secondary hover:text-gold"
    >
      {ok ? <CheckIcon className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
      {ok ? okLabel : label}
    </button>
  );
}

function Toggle({ checked, onChange, label, icon: Icon, hint }) {
  return (
    <label className="flex flex-1 cursor-pointer items-start gap-3 border border-gold-soft bg-navy-deep px-4 py-3 hover:border-gold">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-1 accent-[#BF9B30]"
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-semibold text-[#F3F4F6]">
          {Icon && <Icon className="h-4 w-4 text-gold" />} {label}
        </span>
        {hint && <span className="mt-0.5 block text-[11px] text-muted-km">{hint}</span>}
      </span>
    </label>
  );
}

// Helper: derive overall workflow status for the title pill.
function deriveOverall(translations) {
  const ne = translations?.ne?.publishStatus || 'missing';
  const en = translations?.en?.publishStatus || 'missing';
  if (ne === 'published' || en === 'published') return 'published';
  if (ne === 'draft' || en === 'draft') return 'draft';
  return 'missing';
}

// Strip transient form-only state before persistence.
function normaliseForSave(draft) {
  const cleaned = JSON.parse(JSON.stringify(draft));
  for (const lang of ['ne', 'en']) {
    const t = cleaned.translations[lang];
    if (!t) continue;
    if (t._bodyText !== undefined) {
      t.body = t._bodyText
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
      delete t._bodyText;
    }
    delete t._lastAutoSlug;
  }
  return cleaned;
}

export default function ArticleForm({ articleId, mode = 'edit' }) {
  const router = useRouter();
  const [draft, setDraft] = useState(null);
  const [activeLang, setActiveLang] = useState('ne');
  const [errors, setErrors] = useState({ article: [], ne: {}, en: {} });
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [origin, setOrigin] = useState('');

  useEffect(() => {
    setOrigin(typeof window !== 'undefined' ? window.location.origin : '');
  }, []);

  // Initial load.
  useEffect(() => {
    if (mode === 'create') {
      setDraft(createBlankArticle());
      return;
    }
    const found = getArticleById(articleId);
    if (found) {
      const next = JSON.parse(JSON.stringify(found));
      next.translations = next.translations || {};
      next.translations.ne = next.translations.ne || blankTranslation();
      next.translations.en = next.translations.en || blankTranslation();
      setDraft(next);
    } else {
      setDraft(null);
    }
  }, [articleId, mode]);

  // Live (non-blocking) validation as the user edits.
  const liveErrors = useMemo(() => {
    if (!draft) return { article: [], ne: {}, en: {} };
    return validateArticle(draft, listAllArticles()).errors;
  }, [draft]);

  if (!draft) {
    if (mode === 'edit') {
      return (
        <div className="mx-auto max-w-3xl px-6 py-12 text-secondary">
          Article not found.{' '}
          <Link href="/admin/articles" className="text-gold hover:underline">
            Back to list
          </Link>
        </div>
      );
    }
    return null;
  }

  // ── Mutators ──────────────────────────────────────────────
  const updateArticle = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const updateTranslation = (lang, patch) =>
    setDraft((d) => ({
      ...d,
      translations: {
        ...d.translations,
        [lang]: { ...d.translations[lang], ...patch },
      },
    }));

  const onTitleChange = (lang, value) => {
    const t = draft.translations[lang] || blankTranslation();
    const slugWasAuto =
      !t.slug || (t._lastAutoSlug && t._lastAutoSlug === t.slug);
    const next = { title: value };
    if (slugWasAuto) {
      const auto = slugify(value);
      next.slug = auto;
      next._lastAutoSlug = auto;
    }
    updateTranslation(lang, next);
  };

  // ── Persistence actions ───────────────────────────────────
  const onSave = ({ silent = false } = {}) => {
    setSaving(true);
    try {
      const cleaned = normaliseForSave(draft);
      saveArticle(cleaned);
      setErrors({ article: [], ne: {}, en: {} });
      setSavedAt(new Date());
      if (mode === 'create' && !silent) {
        router.push(`/admin/articles/${cleaned.id}/edit`);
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
    // Save current edits first so the publish action sees the latest.
    const saved = onSave({ silent: true });
    if (!saved) return;
    const t = saved.translations[lang];
    const next = t.publishStatus === 'published' ? 'draft' : 'published';
    try {
      const updated = setTranslationPublishStatus(saved.id, lang, next);
      setDraft(updated);
      setErrors({ article: [], ne: {}, en: {} });
      setSavedAt(new Date());
    } catch (err) {
      if (err.validation) {
        setErrors(err.validation);
        if (Object.keys(err.validation[lang] || {}).length > 0) {
          setActiveLang(lang);
        }
      } else {
        alert(err.message || 'Could not change publish status.');
      }
    }
  };

  const onPreview = (lang) => {
    const slug = draft.translations[lang]?.slug;
    if (!slug) {
      alert(
        `Add a slug to the ${lang === 'ne' ? 'Nepali' : 'English'} translation first.`
      );
      return;
    }
    const saved = onSave({ silent: true });
    if (!saved) return;
    window.open(langPath(lang, `articles/${slug}`) + '?preview=1', '_blank');
  };

  const onDelete = () => {
    deleteArticle(draft.id);
    router.push('/admin/articles');
  };

  // ── Derived state for the UI ──────────────────────────────
  const t = draft.translations[activeLang];
  const langErr = errors[activeLang] || {};
  const liveLangErr = liveErrors[activeLang] || {};
  const articleErrors = errors.article || [];
  const overall = deriveOverall(draft.translations);

  const nePub = hasPublishedTranslation(draft, 'ne');
  const enPub = hasPublishedTranslation(draft, 'en');
  const nePublicUrl =
    nePub && origin
      ? `${origin}${langPath('ne', `articles/${draft.translations.ne.slug}`)}`
      : '';
  const enPublicUrl =
    enPub && origin
      ? `${origin}${langPath('en', `articles/${draft.translations.en.slug}`)}`
      : '';

  return (
    <div className="mx-auto max-w-5xl px-4 pb-32 pt-6 md:px-6">
      {/* Top crumb + saved indicator */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href="/admin/articles"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold"
        >
          <ArrowLeft className="h-3 w-3" /> Back to articles
        </Link>
        {savedAt && (
          <span className="flex items-center gap-1 text-[11px] text-emerald-400">
            <CheckCircle2 className="h-3 w-3" /> Saved {savedAt.toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Big title */}
      <div className="mb-6">
        <div className="eyebrow">{mode === 'create' ? 'New story' : 'Edit story'}</div>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-2xl font-bold text-[#F3F4F6] md:text-3xl">
            {draft.translations.ne?.title ||
              draft.translations.en?.title ||
              'Untitled story'}
          </h1>
          <StatusPill status={overall} />
        </div>
        <p className="mt-2 text-xs text-muted-km md:text-sm">
          Tip: write the story, choose a hero image, then publish each language separately when it’s ready.
        </p>
      </div>

      {articleErrors.length > 0 && (
        <div className="mb-4 border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <div className="mb-1 flex items-center gap-2 font-bold">
            <AlertCircle className="h-4 w-4" /> Fix the following before saving
          </div>
          <ul className="list-disc pl-6 text-xs">
            {articleErrors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-6">
        {/* ── 1. Story Setup ────────────────────────────────── */}
        <Section
          icon={Newspaper}
          eyebrow="Step 1"
          title="Story setup"
          description="Where this story lives and when it was reported."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Category" required>
              <select
                value={draft.category}
                onChange={(e) => updateArticle({ category: e.target.value })}
                className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.labels.en}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Author" required>
              <input
                type="text"
                value={draft.author || ''}
                onChange={(e) => updateArticle({ author: e.target.value })}
                placeholder="Reporter or columnist name"
                className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
              />
            </Field>
          </div>

          <div className="mt-5">
            <Field
              label="Publish date & time"
              hint="Stored internally in ISO 8601 with the Nepal Time offset (+05:45)."
            >
              <DateTimePicker
                value={draft.publishedAt}
                onChange={(iso) => updateArticle({ publishedAt: iso })}
              />
            </Field>
          </div>

          <div className="mt-5">
            <Field
              label="Tags"
              hint="Type a tag and press Enter or comma. Click × on a chip to remove."
            >
              <TagInput
                tags={draft.tags || []}
                onChange={(tags) => updateArticle({ tags })}
                placeholder="e.g. parliament, budget, monsoon…"
              />
            </Field>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <Toggle
              checked={!!draft.isFeatured}
              onChange={(v) => updateArticle({ isFeatured: v })}
              label="Mark as featured"
              icon={Star}
              hint="Editorial flag — “this story is recommended for the homepage hero.” It does NOT automatically place the story on the homepage."
            />
            <Toggle
              checked={!!draft.isBreaking}
              onChange={(v) => updateArticle({ isBreaking: v })}
              label="Show breaking-news ribbon"
              icon={Flame}
              hint="Displays a red “Breaking” banner at the top of the homepage when this story is the active hero."
            />
          </div>
          <div className="mt-3 flex flex-wrap items-start gap-3 border-l-2 border-gold-soft bg-navy-deep p-3 text-[11px] text-muted-km">
            <Star className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-gold" />
            <span className="min-w-0 flex-1">
              Featured marks this article as recommended for homepage placement.
              To actually place it on the homepage, open{' '}
              <Link href="/admin/homepage" className="text-gold underline hover:text-gold-light">
                Homepage curation
              </Link>{' '}
              and choose it as the <em className="not-italic text-secondary">main story</em>, then click <em className="not-italic text-secondary">Save curation</em>.
            </span>
            <Link
              href="/admin/homepage"
              className="inline-flex flex-shrink-0 items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-secondary hover:text-gold"
            >
              <Star className="h-3 w-3" /> Curate homepage
            </Link>
          </div>
        </Section>

        {/* ── 2. Hero Image ─────────────────────────────────── */}
        <Section
          icon={Eye}
          eyebrow="Step 2"
          title="Hero image"
          description="The lead image readers see on cards, the homepage and Facebook share previews."
        >
          <HeroImagePicker
            src={draft.heroImage}
            onChange={(src) => updateArticle({ heroImage: src })}
            altNe={draft.translations.ne?.imageAlt}
            altEn={draft.translations.en?.imageAlt}
            onAltNeChange={(v) => updateTranslation('ne', { imageAlt: v })}
            onAltEnChange={(v) => updateTranslation('en', { imageAlt: v })}
          />
          {(errors.ne?.imageAlt || errors.en?.imageAlt) && (
            <div className="mt-3 flex items-center gap-2 text-[11px] text-red-400">
              <AlertCircle className="h-3 w-3" /> {errors.ne?.imageAlt || errors.en?.imageAlt}
            </div>
          )}
        </Section>

        {/* ── 3 / 4. Content tabs ───────────────────────────── */}
        <section className="border border-gold-soft bg-navy-card">
          <header className="border-b border-gold-soft px-5 py-4 md:px-6">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center border border-gold-soft bg-navy-deep text-gold">
                <span className="font-serif text-sm font-bold">{activeLang === 'ne' ? 'ने' : 'En'}</span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="eyebrow">Steps 3 &amp; 4</div>
                <h2 className="font-serif text-lg font-bold text-[#F3F4F6] md:text-xl">Story content</h2>
                <p className="mt-1 text-xs text-muted-km md:text-sm">
                  Nepali and English are tracked as independent translations. Publish each one when it’s ready.
                </p>
              </div>
            </div>

            {/* Language tabs */}
            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Language">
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
                    className={`flex items-center gap-2 border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${
                      active
                        ? 'border-gold bg-gold/10 text-gold'
                        : 'border-gold-soft bg-navy-deep text-secondary hover:text-gold'
                    }`}
                  >
                    {LANG_LABEL[l]}
                    <StatusPill status={status} />
                  </button>
                );
              })}
            </div>
          </header>

          <div className="p-5 md:p-6" lang={activeLang}>
            <div className="grid gap-5">
              <Field
                label={activeLang === 'ne' ? 'शीर्षक · Headline' : 'Headline'}
                required={t.publishStatus === 'published'}
                error={langErr.title}
              >
                <input
                  type="text"
                  value={t.title || ''}
                  onChange={(e) => onTitleChange(activeLang, e.target.value)}
                  placeholder={activeLang === 'ne' ? 'शीर्षक लेख्नुहोस्…' : 'Enter headline…'}
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-base text-[#F3F4F6] md:text-lg"
                />
              </Field>

              <Field
                label="URL slug"
                required={t.publishStatus === 'published'}
                error={langErr.slug || liveLangErr.slug}
                hint={`Appears in the public URL. The story will live at ${origin || ''}${langPath(
                  activeLang,
                  `articles/${t.slug || '<slug>'}`
                )}`}
              >
                <input
                  type="text"
                  value={t.slug || ''}
                  onChange={(e) =>
                    updateTranslation(activeLang, { slug: e.target.value, _lastAutoSlug: undefined })
                  }
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm font-mono text-[#F3F4F6]"
                />
              </Field>

              <Field
                label={activeLang === 'ne' ? 'सारांश · Summary' : 'Summary'}
                required={t.publishStatus === 'published'}
                error={langErr.excerpt}
                hint="2–3 sentence dek used on cards, the article header and as the Open Graph description."
              >
                <textarea
                  rows={3}
                  value={t.excerpt || ''}
                  onChange={(e) => updateTranslation(activeLang, { excerpt: e.target.value })}
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm leading-relaxed text-[#F3F4F6]"
                />
              </Field>

              <Field
                label="Body"
                required={t.publishStatus === 'published'}
                error={langErr.body}
                hint="Separate paragraphs with a blank line. Each paragraph is rendered as its own <p> on the page."
              >
                <textarea
                  rows={12}
                  value={t._bodyText !== undefined ? t._bodyText : (t.body || []).join('\n\n')}
                  onChange={(e) => updateTranslation(activeLang, { _bodyText: e.target.value })}
                  className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm leading-relaxed text-[#F3F4F6]"
                />
              </Field>

              {/* SEO */}
              <div className="border border-gold-soft bg-navy-deep p-4">
                <div className="eyebrow mb-3">Search engines</div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="SEO title" hint="Falls back to the headline if blank.">
                    <input
                      type="text"
                      value={t.seoTitle || ''}
                      onChange={(e) => updateTranslation(activeLang, { seoTitle: e.target.value })}
                      className="focus-gold w-full border border-gold-soft bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]"
                    />
                  </Field>
                  <Field label="SEO description" hint="Falls back to the summary if blank.">
                    <input
                      type="text"
                      value={t.seoDescription || ''}
                      onChange={(e) => updateTranslation(activeLang, { seoDescription: e.target.value })}
                      className="focus-gold w-full border border-gold-soft bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]"
                    />
                  </Field>
                </div>
              </div>

              {/* Facebook block */}
              <div className="border-l-2 border-[#1877F2] bg-navy-deep p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="eyebrow flex items-center gap-2">
                    <Facebook className="h-3 w-3 text-[#1877F2]" fill="currentColor" strokeWidth={0} />
                    Facebook distribution
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <CopyButton getText={() => t.facebookCaption || t.title || ''} label="Copy caption" />
                    {t.publishStatus === 'published' && t.slug && (
                      <CopyButton
                        getText={() => `${origin}${langPath(activeLang, `articles/${t.slug}`)}`}
                        label="Copy article URL"
                      />
                    )}
                  </div>
                </div>
                <div className="grid gap-4">
                  <Field label="Hook line" hint="One short, sharp opening line that stops the scroll.">
                    <input
                      type="text"
                      value={t.facebookHook || ''}
                      onChange={(e) => updateTranslation(activeLang, { facebookHook: e.target.value })}
                      className="focus-gold w-full border border-gold-soft bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]"
                    />
                  </Field>
                  <Field label="Caption" hint="The main paragraph that goes with the link in the Facebook post.">
                    <textarea
                      rows={3}
                      value={t.facebookCaption || ''}
                      onChange={(e) => updateTranslation(activeLang, { facebookCaption: e.target.value })}
                      className="focus-gold w-full border border-gold-soft bg-[#0B1120] px-3 py-2 text-sm leading-relaxed text-[#F3F4F6]"
                    />
                  </Field>
                  <Field label="Hashtags">
                    <TagInput
                      tags={t.facebookHashtags || []}
                      onChange={(tags) => updateTranslation(activeLang, { facebookHashtags: tags })}
                      placeholder="#politicalreview, #budget…"
                      caseInsensitive={false}
                    />
                  </Field>
                </div>
              </div>

              <Field
                label="Status for this language"
                hint="‘Published’ shows the story to readers in this language. ‘Draft’ keeps it private. ‘Empty’ means there is no translation yet."
              >
                <select
                  value={t.publishStatus || 'missing'}
                  onChange={(e) => updateTranslation(activeLang, { publishStatus: e.target.value })}
                  className="focus-gold border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
                >
                  <option value="missing">Empty — no translation yet</option>
                  <option value="draft">Draft — saved, not visible to readers</option>
                  <option value="published">Published — live on the site</option>
                </select>
              </Field>
            </div>
          </div>
        </section>

        {/* ── 5. Preview & Publish ──────────────────────────── */}
        <Section
          icon={Send}
          eyebrow="Step 5"
          title="Preview & publish"
          description="Save your changes, preview each language, then publish them independently."
        >
          {/* Per-language status & public URL */}
          <div className="grid gap-3 md:grid-cols-2">
            {['ne', 'en'].map((l) => {
              const tr = draft.translations[l] || blankTranslation();
              const live = hasPublishedTranslation(draft, l);
              const url =
                live && origin
                  ? `${origin}${langPath(l, `articles/${tr.slug}`)}`
                  : '';
              return (
                <div key={l} className="border border-gold-soft bg-navy-deep p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F3F4F6]">
                      {LANG_LABEL[l]}
                    </span>
                    <StatusPill status={tr.publishStatus || 'missing'} />
                  </div>
                  {live ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[11px] text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Live for readers
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <LinkIcon className="h-3 w-3 text-gold" />
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate text-secondary hover:text-gold"
                          title={url}
                        >
                          {url}
                        </a>
                        <CopyButton getText={() => url} />
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-km">
                      {tr.publishStatus === 'draft'
                        ? 'Draft saved — readers cannot see this language yet.'
                        : 'No translation published in this language yet.'}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Section>
      </div>

      {/* Sticky action bar */}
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
                <div key={l} className="flex items-center gap-2 border-l border-gold-soft pl-2">
                  <button
                    type="button"
                    onClick={() => onPreview(l)}
                    className="inline-flex items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary hover:text-gold"
                    title={`Preview ${LANG_LABEL[l]}`}
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview {l.toUpperCase()}
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePublish(l)}
                    className={`inline-flex items-center gap-1.5 border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] ${
                      isPub
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                        : 'border-emerald-500/60 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                    }`}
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
                </div>
              );
            })}

            <div className="ml-auto flex items-center gap-2">
              {mode === 'edit' && (
                confirmDelete ? (
                  <>
                    <span className="text-[11px] text-red-300">Delete this story?</span>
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
          <div className="mt-2 text-[11px] text-muted-km">
            Public visibility:{' '}
            <span className={nePub ? 'text-emerald-400' : ''}>{nePub ? 'NE live' : 'NE hidden'}</span> ·{' '}
            <span className={enPub ? 'text-emerald-400' : ''}>{enPub ? 'EN live' : 'EN hidden'}</span>
            {savedAt && <> · Last saved {savedAt.toLocaleTimeString()}</>}
          </div>
        </div>
      </div>
    </div>
  );
}
