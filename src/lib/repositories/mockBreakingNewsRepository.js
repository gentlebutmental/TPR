// =============================================================
// MOCK BREAKING NEWS REPOSITORY
//
// Same hybrid prototype persistence shape as the article and
// homepage repositories. Server returns seed only; client merges
// a localStorage overlay.
//
// PROTOTYPE-ONLY. Production: HTTP client against the FastAPI
// /api/admin/breaking-news endpoints (api-contract §9).
// =============================================================

import { SEED_BREAKING_NEWS } from "./seedBreakingNews";

const STORAGE_KEY = "tpr_breaking_news_overlay_v1";
const isClient = () => typeof window !== "undefined" && !!window.localStorage;

const clone = (x) => JSON.parse(JSON.stringify(x));

const emptyOverlay = () => ({ updates: {}, deletedIds: [] });

const readOverlay = () => {
  if (!isClient()) return emptyOverlay();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyOverlay();
    const parsed = JSON.parse(raw);
    return {
      updates: parsed.updates || {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return emptyOverlay();
  }
};

const writeOverlay = (overlay) => {
  if (!isClient()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay));
    window.dispatchEvent(new CustomEvent("tpr:breaking-changed"));
  } catch {
    /* ignore */
  }
};

const composeAll = () => {
  const overlay = readOverlay();
  const deleted = new Set(overlay.deletedIds);
  const updates = overlay.updates || {};
  const result = [];
  const seen = new Set();
  for (const item of SEED_BREAKING_NEWS) {
    if (deleted.has(item.id)) continue;
    result.push(clone(updates[item.id] || item));
    seen.add(item.id);
  }
  for (const id of Object.keys(updates)) {
    if (!seen.has(id) && !deleted.has(id)) {
      result.push(clone(updates[id]));
    }
  }
  return result;
};

export const mockBreakingNewsRepository = {
  list() {
    if (!isClient()) return SEED_BREAKING_NEWS.map(clone);
    return composeAll();
  },

  getById(id) {
    if (!id) return null;
    return this.list().find((b) => b.id === id) || null;
  },

  upsert(item) {
    if (!isClient()) {
      throw new Error("mockBreakingNewsRepository.upsert is client-only");
    }
    if (!item || !item.id) {
      throw new Error("upsert: item.id is required");
    }
    const overlay = readOverlay();
    overlay.updates[item.id] = clone({
      ...item,
      updatedAt: new Date().toISOString(),
    });
    overlay.deletedIds = overlay.deletedIds.filter((x) => x !== item.id);
    writeOverlay(overlay);
    return overlay.updates[item.id];
  },

  remove(id) {
    if (!isClient()) {
      throw new Error("mockBreakingNewsRepository.remove is client-only");
    }
    const overlay = readOverlay();
    if (overlay.updates[id]) delete overlay.updates[id];
    if (!overlay.deletedIds.includes(id)) overlay.deletedIds.push(id);
    writeOverlay(overlay);
  },

  reset() {
    if (!isClient()) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("tpr:breaking-changed"));
    } catch {
      /* ignore */
    }
  },

  hasOverlay() {
    if (!isClient()) return false;
    const o = readOverlay();
    return Object.keys(o.updates).length > 0 || (o.deletedIds || []).length > 0;
  },

  onChange(handler) {
    if (!isClient()) return () => {};
    const wrap = () => handler();
    window.addEventListener("storage", wrap);
    window.addEventListener("tpr:breaking-changed", wrap);
    return () => {
      window.removeEventListener("storage", wrap);
      window.removeEventListener("tpr:breaking-changed", wrap);
    };
  },
};
