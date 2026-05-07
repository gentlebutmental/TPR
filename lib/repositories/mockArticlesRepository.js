// =============================================================
// MOCK ARTICLES REPOSITORY
//
// Hybrid prototype persistence:
//   • Server: returns the seed snapshot only.
//   • Client: returns seed merged with a localStorage overlay
//     so admin edits/creations survive browser refresh.
//
// PROTOTYPE-ONLY. Not safe for production:
//   - localStorage is per-browser
//   - no concurrent-edit protection
//   - no auth checks
//
// All access goes through the `articleService` so this module
// can be swapped for a FastAPI/Mongo adapter later without
// changing any UI code.
// =============================================================

import { SEED_ARTICLES } from "./seedArticles";

const STORAGE_KEY = "tpr_articles_overlay_v1";
const isClient = () => typeof window !== "undefined" && !!window.localStorage;

const cloneArticle = (a) => JSON.parse(JSON.stringify(a));
const cloneList = (arr) => arr.map(cloneArticle);

// -------------------------------------------------------------
// Overlay shape:
//   {
//     updates: { [id]: <full article record> },   // edits OR new
//     deletedIds: [id, id, ...],
//   }
// -------------------------------------------------------------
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
    // Notify listeners in the same tab.
    window.dispatchEvent(new CustomEvent("tpr:articles-changed"));
  } catch {
    /* ignore quota errors in prototype */
  }
};

// -------------------------------------------------------------
// Compose the effective article list (seed ⊕ overlay)
// -------------------------------------------------------------
const composeAll = () => {
  const overlay = readOverlay();
  const deleted = new Set(overlay.deletedIds);
  const updates = overlay.updates || {};

  // Start with seed minus deleted
  const result = [];
  const seenIds = new Set();
  for (const a of SEED_ARTICLES) {
    if (deleted.has(a.id)) continue;
    if (updates[a.id]) {
      result.push(cloneArticle(updates[a.id]));
    } else {
      result.push(cloneArticle(a));
    }
    seenIds.add(a.id);
  }
  // Append admin-created records not present in seed
  for (const id of Object.keys(updates)) {
    if (!seenIds.has(id) && !deleted.has(id)) {
      result.push(cloneArticle(updates[id]));
    }
  }
  return result;
};

// -------------------------------------------------------------
// Public repo API
// -------------------------------------------------------------
export const mockArticlesRepository = {
  /**
   * Returns the effective article list (seed merged with overlay).
   * Server-side this is just the seed snapshot.
   */
  list() {
    if (!isClient()) return cloneList(SEED_ARTICLES);
    return composeAll();
  },

  getById(id) {
    if (!id) return null;
    return this.list().find((a) => a.id === id) || null;
  },

  /**
   * Admin write: full article upsert.
   * The article must include `id`. Caller is responsible for
   * supplying a fresh id when creating (e.g., `art-<timestamp>`).
   */
  upsert(article) {
    if (!isClient()) {
      throw new Error("mockArticlesRepository.upsert is client-only");
    }
    if (!article || !article.id) {
      throw new Error("upsert: article.id is required");
    }
    const overlay = readOverlay();
    overlay.updates[article.id] = cloneArticle({
      ...article,
      updatedAt: new Date().toISOString(),
    });
    overlay.deletedIds = overlay.deletedIds.filter(
      (x) => x !== article.id
    );
    writeOverlay(overlay);
    return overlay.updates[article.id];
  },

  /**
   * Soft-delete: marks an article as deleted from the overlay.
   * Seed articles are never physically removed; the overlay just
   * suppresses them. `reset()` brings them back.
   */
  remove(id) {
    if (!isClient()) {
      throw new Error("mockArticlesRepository.remove is client-only");
    }
    const overlay = readOverlay();
    if (overlay.updates[id]) delete overlay.updates[id];
    if (!overlay.deletedIds.includes(id)) overlay.deletedIds.push(id);
    writeOverlay(overlay);
  },

  /**
   * Resets all overlay edits/creations/deletions.
   * Brings the prototype back to the pristine seed.
   */
  reset() {
    if (!isClient()) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("tpr:articles-changed"));
    } catch {
      /* ignore */
    }
  },

  /**
   * Returns true if the overlay holds any edits/creations/deletions.
   */
  hasOverlay() {
    if (!isClient()) return false;
    const o = readOverlay();
    return (
      Object.keys(o.updates).length > 0 || (o.deletedIds || []).length > 0
    );
  },

  /**
   * Subscribes a callback to be notified whenever the overlay
   * changes (any edit, create, delete or reset).
   * Returns an unsubscribe function.
   */
  onChange(handler) {
    if (!isClient()) return () => {};
    const wrap = () => handler();
    window.addEventListener("storage", wrap);
    window.addEventListener("tpr:articles-changed", wrap);
    return () => {
      window.removeEventListener("storage", wrap);
      window.removeEventListener("tpr:articles-changed", wrap);
    };
  },
};
