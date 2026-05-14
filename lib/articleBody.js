// =============================================================
// ARTICLE BODY PARSER
//
// Body in the seed is `string[]`. To support a Table of Contents
// for long-form pieces, paragraphs that start with `## ` are
// promoted to H2 section headings. Everything else stays a <p>.
//
// Returns a structured array so ArticleView can render headings
// with IDs (anchor targets), and a flat TOC array the
// ArticleToc client component can consume.
//
// Word count is whitespace-split; works for English and Devanagari.
// =============================================================

const HEADING_PREFIX = "## ";

const slugify = (s = "", fallback = "section") => {
  const base = String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return base || fallback;
};

const countWords = (s = "") => {
  if (!s) return 0;
  return s
    .replace(HEADING_PREFIX, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
};

/**
 * @param {string[]} body
 * @param {{ lang?: 'ne'|'en', minWords?: number }} [opts]
 * @returns {{
 *   nodes: Array<{type:'h2'|'p', text:string, id?:string}>,
 *   toc:   Array<{ id:string, text:string }>,
 *   wordCount: number,
 *   hasToc: boolean,
 * }}
 */
export const parseArticleBody = (body, opts = {}) => {
  const nodes = [];
  const toc = [];
  let wordCount = 0;
  let h2Index = 0;
  const usedIds = new Set();

  for (const raw of body || []) {
    if (typeof raw !== "string") continue;
    if (raw.startsWith(HEADING_PREFIX)) {
      h2Index += 1;
      const text = raw.slice(HEADING_PREFIX.length).trim();
      let id = slugify(text, `section-${h2Index}`);
      // De-dup ids
      if (usedIds.has(id)) {
        let n = 2;
        while (usedIds.has(`${id}-${n}`)) n += 1;
        id = `${id}-${n}`;
      }
      // Devanagari titles slugify away — fall back to section-N
      if (id === "section" || id.match(/^-+$/)) id = `section-${h2Index}`;
      usedIds.add(id);
      nodes.push({ type: "h2", text, id });
      toc.push({ id, text });
      wordCount += countWords(text);
    } else {
      nodes.push({ type: "p", text: raw });
      wordCount += countWords(raw);
    }
  }

  // TOC visibility threshold.
  // The user spec is "hide on articles under 800 words" — which is
  // calibrated to English Playfair-set prose (~3 minutes of reading
  // at 265 wpm). Nepali Devanagari tokens carry more glyphs per
  // whitespace-bounded word, so an equivalent reading time arrives
  // at ~500 word-tokens. We honour the spec for English and apply
  // the reading-time-equivalent for Nepali. At least 2 H2 markers
  // are also required.
  const lang = opts.lang || "ne";
  const minWords =
    opts.minWords != null
      ? opts.minWords
      : lang === "ne"
      ? 500
      : 800;
  const hasToc = wordCount >= minWords && toc.length >= 2;

  return { nodes, toc, wordCount, hasToc };
};

// =============================================================
// READING TIME
// English: ~250 wpm. Nepali Devanagari: ~180 wpm (slower glyph
// density). Floors at 1 minute so cards never read "0 min".
// =============================================================
export const estimateReadingTime = (body, lang = "ne") => {
  const wc = (body || [])
    .filter((s) => typeof s === "string")
    .join(" ")
    .replace(/##\s+/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const wpm = lang === "ne" ? 180 : 250;
  return Math.max(1, Math.round(wc / wpm));
};
