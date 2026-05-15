// =============================================================
// SEED HOMEPAGE CONFIG — default homepage curation.
//
// Single source of truth for the homepage layout that ships
// with the app. Admin overlays (localStorage) are merged on top.
//
// Future production: a `homepage_config` collection in MongoDB.
// =============================================================

export const SECTION_KEYS = [
  "featuredHero",
  "secondaryStories",
  "latestNews",
  "national",
  "international",
  "sports",
  "editorsDesk",
  "facebookPlaceholder",
];

export const SECTION_LABELS = {
  featuredHero: { ne: "मुख्य समाचार", en: "Featured Hero" },
  secondaryStories: { ne: "थप मुख्य समाचार", en: "Secondary Stories" },
  latestNews: { ne: "ताजा समाचार", en: "Latest News" },
  national: { ne: "राष्ट्रिय", en: "National" },
  international: { ne: "अन्तर्राष्ट्रिय", en: "International" },
  sports: { ne: "खेलकुद", en: "Sports" },
  editorsDesk: { ne: "सम्पादकीय डेस्क", en: "Editor’s Desk" },
  facebookPlaceholder: { ne: "फेसबुकमा फलो गर्नुहोस्", en: "Follow on Facebook" },
};

export const CATEGORY_SECTION_KEYS = ["latestNews", "national", "international", "sports", "secondaryStories"];

export const SEED_HOMEPAGE_CONFIG = {
  // Single shared config drives both /ne and /en. Per-language
  // visibility is enforced at render time via the article service.
  featuredArticleId: "art-federal-reform-2025",
  secondaryFeaturedArticleIds: [
    "art-budget-debate-2025",
    "art-regional-diplomacy-2025",
    "art-monsoon-disaster-2025",
  ],
  sectionOrder: [
    "featuredHero",
    "secondaryStories",
    "latestNews",
    "national",
    "international",
    "sports",
    "editorsDesk",
    "facebookPlaceholder",
  ],
  enabledSections: {
    featuredHero: true,
    secondaryStories: true,
    latestNews: true,
    national: true,
    international: true,
    sports: true,
    editorsDesk: true,
    facebookPlaceholder: true,
  },
  categorySectionLimits: {
    latestNews: 6,
    national: 3,
    international: 3,
    sports: 3,
    secondaryStories: 3,
  },
  showEditorDeskSection: true,
  showFacebookSectionPlaceholder: true,
  updatedAt: "2025-06-18T12:00:00+05:45",
};
