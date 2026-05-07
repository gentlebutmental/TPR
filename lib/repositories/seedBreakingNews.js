// =============================================================
// SEED BREAKING NEWS — initial bilingual breaking items.
//
// Single source of truth for the breaking strip that ships with
// the app. Admin overlays (localStorage) merge on top.
//
// Future production: a `breaking_news` collection in MongoDB.
// =============================================================

export const BREAKING_LABELS = ["Breaking", "Developing", "Live", "Update"];
export const BREAKING_LABELS_LOCALIZED = {
  Breaking: { ne: "ब्रेकिङ", en: "Breaking" },
  Developing: { ne: "विकासक्रममा", en: "Developing" },
  Live: { ne: "लाइभ", en: "Live" },
  Update: { ne: "अद्यावधिक", en: "Update" },
};

const blankTr = () => ({
  title: "",
  summary: "",
  linkLabel: "",
  publishStatus: "missing",
});

export const SEED_BREAKING_NEWS = [
  {
    id: "br-federal-reform-update",
    label: "Breaking",
    priority: 100,
    isActive: true,
    startsAt: "2025-06-18T08:30:00+05:45",
    endsAt: null,
    linkedArticleId: "art-federal-reform-2025",
    externalUrl: "",
    translations: {
      ne: {
        title:
          "मन्त्रिपरिषदले निजामती सेवा सुधारको तीन वर्षे योजना सार्वजनिक गर्यो",
        summary:
          "चरणबद्ध भर्ना, कार्यसम्पादन बढुवा र प्रदेशस्तरको समायोजनसहितको पूर्ण योजना।",
        linkLabel: "पूर्ण रिपोर्ट पढ्नुहोस्",
        publishStatus: "published",
      },
      en: {
        title:
          "Cabinet unveils three-year civil-service reform roadmap",
        summary:
          "Phased hiring, performance-based promotions and provincial alignment in full.",
        linkLabel: "Read the full report",
        publishStatus: "published",
      },
    },
    createdAt: "2025-06-18T08:30:00+05:45",
    updatedAt: "2025-06-18T08:30:00+05:45",
  },
  {
    id: "br-budget-debate-developing",
    label: "Developing",
    priority: 70,
    isActive: true,
    startsAt: "2025-06-18T09:15:00+05:45",
    endsAt: null,
    linkedArticleId: "art-budget-debate-2025",
    externalUrl: "",
    translations: {
      ne: {
        title:
          "बजेटमा प्रतिपक्षको कडा आपत्ति — पुँजीगत खर्च लक्ष्य ‘अव्यावहारिक’",
        summary:
          "नेपाल कांग्रेस र राप्रपाले फ्लोरमै कडा प्रश्न उठाए।",
        linkLabel: "बहसको सारांश",
        publishStatus: "published",
      },
      en: {
        title:
          "Opposition rejects budget capital-spending target as ‘aspirational’",
        summary:
          "NC and RPP push back during the floor debate.",
        linkLabel: "Debate summary",
        publishStatus: "published",
      },
    },
    createdAt: "2025-06-18T09:15:00+05:45",
    updatedAt: "2025-06-18T09:15:00+05:45",
  },
  {
    id: "br-disaster-control-live",
    label: "Live",
    priority: 60,
    isActive: true,
    startsAt: "2025-06-18T07:00:00+05:45",
    endsAt: null,
    linkedArticleId: null,
    externalUrl: "https://ndrrma.gov.np/",
    translations: {
      ne: {
        title:
          "एनडीआरआरएमएको आपतकालीन अद्यावधिक — मनसुनको पहिलो हप्ता",
        summary:
          "कर्णाली र सुदूरपश्चिमका सात जिल्लामा खोज तथा उद्धार टोली परिचालित।",
        linkLabel: "एनडीआरआरएमए लाइभ",
        publishStatus: "published",
      },
      en: {
        // Draft in EN — will not appear on /en until published.
        title: "NDRRMA live update — first week of monsoon",
        summary: "Search-and-rescue teams deployed in seven districts.",
        linkLabel: "NDRRMA live feed",
        publishStatus: "draft",
      },
    },
    createdAt: "2025-06-18T07:00:00+05:45",
    updatedAt: "2025-06-18T07:00:00+05:45",
  },
  {
    id: "br-archived-update",
    label: "Update",
    priority: 40,
    isActive: false, // archived; should never render publicly
    startsAt: "2025-06-15T12:00:00+05:45",
    endsAt: "2025-06-16T12:00:00+05:45",
    linkedArticleId: null,
    externalUrl: "",
    translations: {
      ne: {
        title: "अघिल्लो साताको ब्रेकडाउन (पुरानो)",
        summary: "अभिलेखमा राखिएको — सार्वजनिक छैन।",
        linkLabel: "",
        publishStatus: "published",
      },
      en: {
        title: "Last week’s breakdown (archived)",
        summary: "Archived — not public.",
        linkLabel: "",
        publishStatus: "published",
      },
    },
    createdAt: "2025-06-15T12:00:00+05:45",
    updatedAt: "2025-06-16T13:00:00+05:45",
  },
];

export const blankBreakingTranslation = blankTr;
