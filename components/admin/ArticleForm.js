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
  slugify,
  validateArticle,
  listAllArticles,
} from '@/lib/services/articleService';

const LANG_LABEL = { ne: 'नेपाली / NE', en: 'English / EN' };
const STATUS_LABEL = {
  published: 'Published',
  draft: 'Draft',
  missing: 'Missing',
};

function StatusPill({ status }) {
  const map = {
    published: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
    draft: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
    missing: 'border-zinc-600/50 bg-zinc-700/20 text-muted-km',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
        map[status] || map.missing
      }`}
    >
      {STATUS_LABEL[status] || status}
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

export default function ArticleForm({ articleId, mode = 'edit' }) {
  const router = useRouter();
  const [draft, setDraft] = useState(null);
  const [activeLang, setActiveLang] = useState('ne');
  const [errors, setErrors] = useState({ article: [], ne: {}, en: {} });
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Initial load.
  useEffect(() => {
    if (mode === 'create') {
      setDraft(createBlankArticle());
      return;
    }
    const found = getArticleById(articleId);
    if (found) {
      // Ensure both translations exist as objects.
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
    const all = listAllArticles();
    const { errors } = validateArticle(draft, all);
    return errors;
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

  const updateArticle = (patch) =>
    setDraft((d) => ({ ...d, ...patch }));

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

  const onSave = () => {
    setSaving(true);
    try {
      const cleaned = JSON.parse(JSON.stringify(draft));
      // Normalise body string from textarea (paragraphs split on blank line).
      for (const lang of ['ne', 'en']) {
        const t = cleaned.translations[lang];
        if (t._bodyText !== undefined) {
          t.body = t._bodyText
            .split(/\n{2,}/)
            .map((s) => s.trim())
            .filter(Boolean);
          delete t._bodyText;
        }
        if (t._hashtagsText !== undefined) {
          t.facebookHashtags = t._hashtagsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          delete t._hashtagsText;
        }
        delete t._lastAutoSlug;
      }
      if (cleaned._tagsText !== undefined) {
        cleaned.tags = cleaned._tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        delete cleaned._tagsText;
      }
      saveArticle(cleaned);
      setErrors({ article: [], ne: {}, en: {} });
      setSavedAt(new Date());
      if (mode === 'create') {
        router.push(`/admin/articles/${cleaned.id}/edit`);
      }
    } catch (err) {
      if (err.validation) setErrors(err.validation);
      else alert(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const onTogglePublish = (lang) => {
    const t = draft.translations[lang];
    const next = t.publishStatus === 'published' ? 'draft' : 'published';
    // Validate against would-be new state.
    const trial = JSON.parse(JSON.stringify(draft));
    trial.translations[lang].publishStatus = next;
    const { ok, errors: vErr } = validateArticle(trial, listAllArticles());
    if (!ok) {
      setErrors(vErr);
      // Switch tab to the offending language for visibility.
      if (Object.keys(vErr[lang] || {}).length > 0) setActiveLang(lang);
      return;
    }
    updateTranslation(lang, { publishStatus: next });
    // Auto-save on toggle for prototype convenience.
    setTimeout(() => {
      // Use the freshly updated draft via state update batching trick:
      setDraft((d) => {
        try {
          saveArticle(d);
          setSavedAt(new Date());
          setErrors({ article: [], ne: {}, en: {} });
        } catch (err) {
          if (err.validation) setErrors(err.validation);
        }
        return d;
      });
    }, 0);
  };

  const onDelete = () => {
    deleteArticle(draft.id);
    router.push('/admin/articles');
  };

  const onPreview = (lang) => {
    const slug = draft.translations[lang]?.slug;
    if (!slug) {
      alert(`Add a slug to the ${lang.toUpperCase()} translation first.`);
      return;
    }
    // Save first so the public route can read the latest version.
    try {
      const cleaned = JSON.parse(JSON.stringify(draft));
      for (const l of ['ne', 'en']) {
        const t = cleaned.translations[l];
        if (t._bodyText !== undefined) {
          t.body = t._bodyText.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
          delete t._bodyText;
        }
        if (t._hashtagsText !== undefined) {
          t.facebookHashtags = t._hashtagsText.split(',').map((s) => s.trim()).filter(Boolean);
          delete t._hashtagsText;
        }
        delete t._lastAutoSlug;
      }
      if (cleaned._tagsText !== undefined) {
        cleaned.tags = cleaned._tagsText.split(',').map((s) => s.trim()).filter(Boolean);
        delete cleaned._tagsText;
      }
      saveArticle(cleaned);
      setDraft(cleaned);
      setSavedAt(new Date());
      window.open(langPath(lang, `articles/${slug}`) + '?preview=1', '_blank');
    } catch (err) {
      if (err.validation) setErrors(err.validation);
      else alert(err.message || 'Preview save failed');
    }
  };

  const t = draft.translations[activeLang];
  const currentLangErrors = errors[activeLang] || {};
  const liveLangErrors = liveErrors[activeLang] || {};
  const articleErrors = errors.article || [];

  const nePub = hasPublishedTranslation(draft, 'ne');
  const enPub = hasPublishedTranslation(draft, 'en');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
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

      <div className="mb-6">
        <div className="eyebrow">{mode === 'create' ? 'New article' : 'Edit article'}</div>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#F3F4F6] md:text-4xl">
          {draft.translations.ne?.title ||
            draft.translations.en?.title ||
            'Untitled article'}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="eyebrow">NE:</span>
          <StatusPill status={draft.translations.ne?.publishStatus || 'missing'} />
          <span className="eyebrow ml-2">EN:</span>
          <StatusPill status={draft.translations.en?.publishStatus || 'missing'} />
        </div>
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

      {/* Article-level fields */}
      <div className="border border-gold-soft bg-navy-card p-6">
        <div className="eyebrow mb-4">Article-level (shared)</div>
        <div className="grid gap-5 md:grid-cols-3">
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
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
          <Field label="Hero image path" hint="Files under /public, e.g. /images/hero.jpg" required>
            <input
              type="text"
              value={draft.heroImage || ''}
              onChange={(e) => updateArticle({ heroImage: e.target.value })}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
        </div>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          <Field label="Published at" hint="ISO 8601 string">
            <input
              type="text"
              value={draft.publishedAt}
              onChange={(e) => updateArticle({ publishedAt: e.target.value })}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
          <Field label="Tags" hint="Comma-separated">
            <input
              type="text"
              value={draft._tagsText !== undefined ? draft._tagsText : (draft.tags || []).join(', ')}
              onChange={(e) => updateArticle({ _tagsText: e.target.value })}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
          <div className="flex items-center gap-4 pt-5 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!draft.isFeatured}
                onChange={(e) => updateArticle({ isFeatured: e.target.checked })}
                className="accent-[#BF9B30]"
              />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={!!draft.isBreaking}
                onChange={(e) => updateArticle({ isBreaking: e.target.checked })}
                className="accent-[#BF9B30]"
              />
              Breaking
            </label>
          </div>
        </div>
      </div>

      {/* Language tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {['ne', 'en'].map((l) => {
          const active = l === activeLang;
          const status = draft.translations[l]?.publishStatus || 'missing';
          return (
            <button
              key={l}
              type="button"
              onClick={() => setActiveLang(l)}
              className={`flex items-center gap-2 border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${
                active
                  ? 'border-gold bg-gold/10 text-gold'
                  : 'border-gold-soft bg-navy-card text-secondary hover:text-gold'
              }`}
            >
              {LANG_LABEL[l]}
              <StatusPill status={status} />
            </button>
          );
        })}
      </div>

      {/* Per-language fields */}
      <div className="mt-4 border border-gold-soft bg-navy-card p-6" lang={activeLang}>
        <div className="grid gap-5">
          <Field label="Title" required={t.publishStatus === 'published'} error={currentLangErrors.title}>
            <input
              type="text"
              value={t.title || ''}
              onChange={(e) => onTitleChange(activeLang, e.target.value)}
              placeholder={activeLang === 'ne' ? 'शीर्षक लेख्नुहोस्...' : 'Enter title...'}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
          <Field
            label="Slug"
            required={t.publishStatus === 'published'}
            error={currentLangErrors.slug || liveLangErrors.slug}
            hint="Used in the URL: /[lang]/articles/<slug>"
          >
            <input
              type="text"
              value={t.slug || ''}
              onChange={(e) => updateTranslation(activeLang, { slug: e.target.value, _lastAutoSlug: undefined })}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
          <Field label="Excerpt" required={t.publishStatus === 'published'} error={currentLangErrors.excerpt}>
            <textarea
              rows={3}
              value={t.excerpt || ''}
              onChange={(e) => updateTranslation(activeLang, { excerpt: e.target.value })}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
          <Field
            label="Body"
            hint="Separate paragraphs with a blank line."
            required={t.publishStatus === 'published'}
            error={currentLangErrors.body}
          >
            <textarea
              rows={12}
              value={t._bodyText !== undefined ? t._bodyText : (t.body || []).join('\n\n')}
              onChange={(e) => updateTranslation(activeLang, { _bodyText: e.target.value })}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm leading-relaxed text-[#F3F4F6]"
            />
          </Field>
          <Field label="Image alt text" required={t.publishStatus === 'published'} error={currentLangErrors.imageAlt}>
            <input
              type="text"
              value={t.imageAlt || ''}
              onChange={(e) => updateTranslation(activeLang, { imageAlt: e.target.value })}
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
          </Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="SEO title">
              <input
                type="text"
                value={t.seoTitle || ''}
                onChange={(e) => updateTranslation(activeLang, { seoTitle: e.target.value })}
                className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
              />
            </Field>
            <Field label="SEO description">
              <input
                type="text"
                value={t.seoDescription || ''}
                onChange={(e) => updateTranslation(activeLang, { seoDescription: e.target.value })}
                className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
              />
            </Field>
          </div>

          <div className="border-l-2 border-[#1877F2] bg-navy-deep p-4">
            <div className="eyebrow mb-3 flex items-center gap-2">
              <Facebook className="h-3 w-3 text-[#1877F2]" fill="currentColor" strokeWidth={0} />{' '}
              Facebook distribution
            </div>
            <div className="grid gap-4">
              <Field label="Facebook caption">
                <textarea
                  rows={3}
                  value={t.facebookCaption || ''}
                  onChange={(e) => updateTranslation(activeLang, { facebookCaption: e.target.value })}
                  className="focus-gold w-full border border-gold-soft bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]"
                />
              </Field>
              <Field label="Facebook hook line">
                <input
                  type="text"
                  value={t.facebookHook || ''}
                  onChange={(e) => updateTranslation(activeLang, { facebookHook: e.target.value })}
                  className="focus-gold w-full border border-gold-soft bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]"
                />
              </Field>
              <Field label="Hashtags" hint="Comma-separated">
                <input
                  type="text"
                  value={t._hashtagsText !== undefined ? t._hashtagsText : (t.facebookHashtags || []).join(', ')}
                  onChange={(e) => updateTranslation(activeLang, { _hashtagsText: e.target.value })}
                  className="focus-gold w-full border border-gold-soft bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]"
                />
              </Field>
            </div>
          </div>

          <Field label="Publish status">
            <select
              value={t.publishStatus || 'missing'}
              onChange={(e) => updateTranslation(activeLang, { publishStatus: e.target.value })}
              className="focus-gold border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            >
              <option value="missing">Missing — no translation in this language</option>
              <option value="draft">Draft — saved but not public</option>
              <option value="published">Published — visible on the public site</option>
            </select>
          </Field>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-gold-soft pt-5">
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="btn-gold inline-flex items-center gap-2 px-5 py-3 text-xs disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            onClick={() => onTogglePublish(activeLang)}
            className={`inline-flex items-center gap-2 border px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] ${
              t.publishStatus === 'published'
                ? 'border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
            }`}
          >
            {t.publishStatus === 'published'
              ? `Unpublish ${activeLang.toUpperCase()}`
              : `Publish ${activeLang.toUpperCase()}`}
          </button>
          <button
            type="button"
            onClick={() => onPreview(activeLang)}
            className="btn-ghost-gold inline-flex items-center gap-2 px-5 py-3 text-xs"
          >
            <Eye className="h-3.5 w-3.5" /> Preview {activeLang.toUpperCase()}
          </button>
          <div className="ml-auto" />
          {mode === 'edit' && (
            confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-red-300">Delete this article?</span>
                <button type="button" onClick={onDelete} className="border border-red-500/60 bg-red-500/20 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-300 hover:bg-red-500/30">
                  Yes, delete
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="px-3 py-2 text-[11px] text-secondary hover:text-gold">
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-2 border border-red-500/40 bg-red-500/5 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            )
          )}
        </div>

        <div className="mt-3 text-[11px] text-muted-km">
          Public visibility: {nePub ? '✅ NE live' : '⚪ NE hidden'} · {enPub ? '✅ EN live' : '⚪ EN hidden'}
        </div>
      </div>
    </div>
  );
}
