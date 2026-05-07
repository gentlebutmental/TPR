// =============================================================
// BREAKING NEWS SERVICE
//
// Curation logic for the public breaking strip plus admin
// validation. The visibility resolver is the source of truth
// for the public ribbon — homepage code must call this service
// and never read the repo directly.
//
// Visibility rule (sacred, parallels article visibility):
//   Show item on /[lang] only if:
//     - isActive === true
//     - now is within [startsAt, endsAt] (endsAt optional)
//     - translations.[lang].publishStatus === "published"
//     - translations.[lang].title is non-empty
// =============================================================

import { breakingNewsRepository } from "@/lib/repositories/breakingNewsRepository";
import {
  BREAKING_LABELS,
  blankBreakingTranslation,
} from "@/lib/repositories/seedBreakingNews";
import {
  getArticleById,
  hasPublishedTranslation,
  getTranslation,
} from "@/lib/services/articleService";
import { langPath } from "@/lib/seo";

export { BREAKING_LABELS };

// ── Reads ───────────────────────────────────────────────────
export const listAllBreakingNews = () => breakingNewsRepository.list();

export const getBreakingNewsById = (id) => breakingNewsRepository.getById(id);

const isWithinWindow = (item, now = Date.now()) => {
  const start = item.startsAt ? new Date(item.startsAt).getTime() : null;
  const end = item.endsAt ? new Date(item.endsAt).getTime() : null;
  if (start && Number.isFinite(start) && now < start) return false;
  if (end && Number.isFinite(end) && now > end) return false;
  return true;
};

/**
 * Predicate: would this item appear in the public breaking strip
 * for the requested language right now?
 */
export const isVisibleForLang = (item, lang, now = Date.now()) => {
  if (!item || !item.isActive) return false;
  const tr = item.translations?.[lang];
  if (!tr || tr.publishStatus !== "published" || !tr.title) return false;
  if (!isWithinWindow(item, now)) return false;
  return true;
};

const sortForRibbon = (a, b) => {
  // Higher priority first; ties broken by most-recent startsAt.
  const pa = Number.isFinite(a.priority) ? a.priority : 0;
  const pb = Number.isFinite(b.priority) ? b.priority : 0;
  if (pb !== pa) return pb - pa;
  const sa = a.startsAt ? new Date(a.startsAt).getTime() : 0;
  const sb = b.startsAt ? new Date(b.startsAt).getTime() : 0;
  return sb - sa;
};

/**
 * Resolves the breaking strip for a given language. Returns
 * an array of view-models with the resolved link target chosen
 * from `linkedArticleId` (preferred when published in that lang)
 * or `externalUrl` (fallback). When neither is available the
 * item is shown as a non-clickable update.
 */
export const resolveBreakingStrip = (lang, now = Date.now()) => {
  const items = listAllBreakingNews()
    .filter((it) => isVisibleForLang(it, lang, now))
    .sort(sortForRibbon);

  return items.map((item) => {
    const tr = item.translations[lang];
    let href = "";
    let isExternal = false;
    if (item.linkedArticleId) {
      const a = getArticleById(item.linkedArticleId);
      if (a && hasPublishedTranslation(a, lang)) {
        href = langPath(lang, `articles/${getTranslation(a, lang).slug}`);
      }
    }
    if (!href && item.externalUrl) {
      href = item.externalUrl;
      isExternal = true;
    }
    return {
      id: item.id,
      label: item.label,
      priority: item.priority,
      title: tr.title,
      summary: tr.summary,
      linkLabel: tr.linkLabel,
      href,
      isExternal,
      startsAt: item.startsAt,
      updatedAt: item.updatedAt,
    };
  });
};

// ── Validation ──────────────────────────────────────────────
const looksLikeUrl = (s) => {
  if (!s) return true;
  try {
    const u = new URL(s);
    return ["http:", "https:"].includes(u.protocol);
  } catch {
    return false;
  }
};

export const validateBreakingNews = (item) => {
  const errors = { item: [], ne: {}, en: {} };
  if (!item) {
    errors.item.push("No record provided.");
    return { ok: false, errors };
  }
  if (!item.id) errors.item.push("Item id is required.");
  if (!BREAKING_LABELS.includes(item.label))
    errors.item.push(`Label must be one of: ${BREAKING_LABELS.join(", ")}.`);
  if (!item.startsAt) errors.item.push("Start date & time is required.");
  if (item.endsAt && item.startsAt) {
    const s = new Date(item.startsAt).getTime();
    const e = new Date(item.endsAt).getTime();
    if (Number.isFinite(s) && Number.isFinite(e) && e <= s) {
      errors.item.push("End date & time must be after the start.");
    }
  }
  if (item.externalUrl && !looksLikeUrl(item.externalUrl)) {
    errors.item.push("External URL must start with http:// or https://.");
  }

  let anyMeaningful = false;
  for (const lang of ["ne", "en"]) {
    const tr = item.translations?.[lang];
    if (!tr) continue;
    const ps = tr.publishStatus || "missing";
    if (!["missing", "draft", "published"].includes(ps)) {
      errors[lang].publishStatus = `Invalid status: ${ps}`;
      continue;
    }
    if (ps !== "missing") anyMeaningful = true;

    if (ps === "published") {
      if (!tr.title || !tr.title.trim()) {
        errors[lang].title = "Title is required to publish this language.";
      }
    }
  }

  if (!anyMeaningful) {
    errors.item.push(
      "At least one of NE or EN must be a draft or published translation."
    );
  }

  const ok =
    errors.item.length === 0 &&
    Object.keys(errors.ne).length === 0 &&
    Object.keys(errors.en).length === 0;

  return { ok, errors };
};

// ── Factories ───────────────────────────────────────────────
export const createBlankBreakingNews = () => {
  const id = `br-new-${Date.now().toString(36)}`;
  const nowIso = new Date().toISOString();
  return {
    id,
    label: "Breaking",
    priority: 50,
    isActive: true,
    startsAt: nowIso,
    endsAt: null,
    linkedArticleId: null,
    externalUrl: "",
    translations: {
      ne: blankBreakingTranslation(),
      en: blankBreakingTranslation(),
    },
    createdAt: nowIso,
    updatedAt: nowIso,
  };
};

export const blankTranslation = blankBreakingTranslation;

// ── Writes ──────────────────────────────────────────────────
export const saveBreakingNews = (draft) => {
  const { ok, errors } = validateBreakingNews(draft);
  if (!ok) {
    const err = new Error("Breaking news validation failed.");
    err.validation = errors;
    throw err;
  }
  return breakingNewsRepository.upsert(draft);
};

export const setBreakingActive = (id, isActive) => {
  const item = getBreakingNewsById(id);
  if (!item) throw new Error(`Breaking news not found: ${id}`);
  return breakingNewsRepository.upsert({ ...item, isActive: !!isActive });
};

export const setTranslationStatus = (id, lang, nextStatus) => {
  if (!["published", "draft", "missing"].includes(nextStatus)) {
    throw new Error(`Invalid status: ${nextStatus}`);
  }
  const item = getBreakingNewsById(id);
  if (!item) throw new Error(`Breaking news not found: ${id}`);
  const next = JSON.parse(JSON.stringify(item));
  next.translations = next.translations || {};
  next.translations[lang] = next.translations[lang] || blankBreakingTranslation();
  next.translations[lang].publishStatus = nextStatus;
  const { ok, errors } = validateBreakingNews(next);
  if (!ok) {
    const err = new Error("Cannot change publish status — validation failed.");
    err.validation = errors;
    throw err;
  }
  return breakingNewsRepository.upsert(next);
};

export const deleteBreakingNews = (id) => breakingNewsRepository.remove(id);

export const resetBreakingNews = () => breakingNewsRepository.reset();

export const hasBreakingOverlay = () => breakingNewsRepository.hasOverlay();

export const subscribeToBreakingNews = (handler) =>
  breakingNewsRepository.onChange(handler);
