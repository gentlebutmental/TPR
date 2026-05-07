// =============================================================
// SITE CONFIG — Single source of truth for bilingual settings.
// Edit here (nav, languages, socials, SEO defaults, WhatsApp etc.)
// and it propagates across the whole site.
// =============================================================

export const LANGUAGES = [
  { code: "ne", label: "नेपाली", shortLabel: "NE", htmlLang: "ne" },
  { code: "en", label: "English", shortLabel: "EN", htmlLang: "en" },
];

export const DEFAULT_LANGUAGE = "ne";

export const isValidLang = (l) => LANGUAGES.some((x) => x.code === l);
export const otherLang = (l) => (l === "ne" ? "en" : "ne");

// -------------------------------------------------------------
// Site identity
// -------------------------------------------------------------
export const site = {
  // Brand (one english wordmark shared across locales)
  name: "The Political Review",
  shortName: "TPR News",
  titleByLang: {
    ne: "द पोलिटिकल रिभ्यू",
    en: "The Political Review",
  },
  taglineByLang: {
    ne: "नेपाली राजनीति, गहिरो विश्लेषण",
    en: "Nepali Politics, Analyzed",
  },
  founder: "Ramesh K. Bista",
  founderImage: "/images/ramesh-bista.jpg",

  // Single source of truth for the official brand mark.
  // The Logo component (components/site/Logo.js) renders this image
  // as a stand-alone brand mark. The "The Political Review" wordmark
  // is a separate element in headers/footers — they sit side-by-side,
  // not stacked.
  logo: {
    src: "/images/tpr-logo.svg",
    width: 533,
    height: 617,
    altByLang: {
      ne: "TPR News लोगो",
      en: "TPR News logo",
    },
  },

  // Contact
  email: "editor@politicalreview.np",
  phone: "+977 9801 234 567",
  whatsapp: "+977 9801 234 567", // placeholder
  address: {
    ne: "ठमेल, काठमाडौं, नेपाल",
    en: "Thamel, Kathmandu, Nepal",
  },

  // Social (Facebook-first brand)
  facebookUrl: "https://facebook.com/",
  facebookPageHandle: "thepoliticalreview",
  twitterUrl: "https://x.com/",
  youtubeUrl: "https://youtube.com/",
  instagramUrl: "https://instagram.com/",

  // SEO / OG defaults
  defaultOgImage: "/images/hero.jpg",
  defaultSeoTitleByLang: {
    ne: "द पोलिटिकल रिभ्यू — नेपाली राजनीति, गहिरो विश्लेषण",
    en: "The Political Review — Nepali Politics, Analyzed",
  },
  defaultSeoDescriptionByLang: {
    ne: "राष्ट्रिय, अन्तर्राष्ट्रिय र खेलकुदका विश्वसनीय समाचार र सम्पादकीय विश्लेषण — द पोलिटिकल रिभ्यूबाट।",
    en: "Independent, in-depth Nepali reporting and editorial analysis on national affairs, geopolitics, and sports — from The Political Review.",
  },
};

// -------------------------------------------------------------
// Main navigation (bilingual)
// Each link: href is built relative to the current /[lang]/ prefix
// by the Header component; only the path suffix is stored here.
// -------------------------------------------------------------
export const NAV = [
  { key: "home",          path: "",              label: { ne: "गृहपृष्ठ",       en: "Home" } },
  { key: "national",      path: "national",      label: { ne: "राष्ट्रिय",          en: "National" } },
  { key: "international", path: "international", label: { ne: "अन्तर्राष्ट्रिय",      en: "International" } },
  { key: "sports",        path: "sports",        label: { ne: "खेलकुद",          en: "Sports" } },
  { key: "contact",       path: "contact",       label: { ne: "सम्पर्क",           en: "Contact Us" } },
];

// Utility bar (secondary links / quick jumps)
export const TOP_BAR = [
  { key: "national",      path: "national",      label: { ne: "राष्ट्रिय",     en: "National" } },
  { key: "international", path: "international", label: { ne: "अन्तर्राष्ट्रिय", en: "International" } },
  { key: "sports",        path: "sports",        label: { ne: "खेलकुद",     en: "Sports" } },
  { key: "editors-desk",  path: "editors-desk",  label: { ne: "सम्पादकीय डेस्क", en: "Editor's Desk" } },
];

// Footer columns (bilingual headings)
export const FOOTER_COLS = [
  {
    heading: { ne: "विभागहरू",   en: "Sections" },
    items: [
      { path: "national",      label: { ne: "राष्ट्रिय",     en: "National" } },
      { path: "international", label: { ne: "अन्तर्राष्ट्रिय", en: "International" } },
      { path: "sports",        label: { ne: "खेलकुद",     en: "Sports" } },
    ],
  },
  {
    heading: { ne: "प्रकाशन",     en: "Publication" },
    items: [
      { path: "editors-desk", label: { ne: "सम्पादकीय डेस्क", en: "Editor's Desk" } },
      { path: "contact", label: { ne: "सम्पर्क",         en: "Contact" } },
    ],
  },
];

// Paths a language switcher should preserve as direct equivalents.
// If a path isn't listed, switch falls back to the localized home.
export const SWITCHABLE_STATIC_PATHS = new Set([
  "",
  "national",
  "international",
  "sports",
  "contact",
  "editors-desk",
]);
