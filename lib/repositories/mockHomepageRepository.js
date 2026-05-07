// =============================================================
// MOCK HOMEPAGE REPOSITORY
//
// Hybrid prototype persistence (mirrors the article repo):
//   • Server: returns the seed config snapshot.
//   • Client: returns seed merged with a localStorage overlay.
//
// PROTOTYPE-ONLY. Production will be a HTTP client against
// FastAPI / Mongo (collection: homepage_config).
// =============================================================

import { SEED_HOMEPAGE_CONFIG } from "./seedHomepageConfig";

const STORAGE_KEY = "tpr_homepage_overlay_v1";
const isClient = () => typeof window !== "undefined" && !!window.localStorage;

const clone = (obj) => JSON.parse(JSON.stringify(obj));

const readOverlay = () => {
  if (!isClient()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeOverlay = (cfg) => {
  if (!isClient()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new CustomEvent("tpr:homepage-changed"));
  } catch {
    /* ignore quota errors in prototype */
  }
};

const compose = () => {
  const overlay = readOverlay();
  if (!overlay) return clone(SEED_HOMEPAGE_CONFIG);
  // Deep merge with seed defaults to be forward-compatible if new
  // fields are added to the seed but the overlay was saved earlier.
  const merged = clone(SEED_HOMEPAGE_CONFIG);
  for (const k of Object.keys(overlay)) {
    if (
      overlay[k] &&
      typeof overlay[k] === "object" &&
      !Array.isArray(overlay[k]) &&
      merged[k] &&
      typeof merged[k] === "object"
    ) {
      merged[k] = { ...merged[k], ...overlay[k] };
    } else {
      merged[k] = overlay[k];
    }
  }
  return merged;
};

export const mockHomepageRepository = {
  get() {
    if (!isClient()) return clone(SEED_HOMEPAGE_CONFIG);
    return compose();
  },

  save(patch) {
    if (!isClient()) {
      throw new Error("mockHomepageRepository.save is client-only");
    }
    const current = compose();
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
    writeOverlay(next);
    return next;
  },

  reset() {
    if (!isClient()) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("tpr:homepage-changed"));
    } catch {
      /* ignore */
    }
  },

  hasOverlay() {
    return !!readOverlay();
  },

  onChange(handler) {
    if (!isClient()) return () => {};
    const wrap = () => handler();
    window.addEventListener("storage", wrap);
    window.addEventListener("tpr:homepage-changed", wrap);
    return () => {
      window.removeEventListener("storage", wrap);
      window.removeEventListener("tpr:homepage-changed", wrap);
    };
  },
};
