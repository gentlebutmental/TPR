// Bilingual category model. slug stays the same across both languages.
// Labels, SEO titles and descriptions are localized per language.

export const CATEGORIES = [
  {
    id: "cat-national",
    slug: "national",
    labels:         { ne: "राष्ट्रिय",     en: "National" },
    seoTitle: {
      ne: "राष्ट्रिय समाचार र विश्लेषण — द पोलिटिकल रिभ्यू",
      en: "National News & Analysis — The Political Review",
    },
    seoDescription: {
      ne: "नेपालको संघीय राजनीति, संसद, नीति निर्माण र तहगत शासनसंग सम्बन्धित गहिरो रिपोर्ट र सम्पादकीय विश्लेषण।",
      en: "In-depth reporting and editorial analysis on Nepal's federal politics, parliament, policy-making and provincial governance.",
    },
  },
  {
    id: "cat-international",
    slug: "international",
    labels:         { ne: "अन्तर्राष्ट्रिय", en: "International" },
    seoTitle: {
      ne: "अन्तर्राष्ट्रिय समाचार र कूटनीति — द पोलिटिकल रिभ्यू",
      en: "International News & Diplomacy — The Political Review",
    },
    seoDescription: {
      ne: "छिमेकी र विश्व राजनीतिमा नेपालको स्थान, कूटनीतिक सम्बन्ध र क्षेत्रीय सम्बन्धहरूको विश्लेषण।",
      en: "Nepal's foreign policy, regional diplomacy and global affairs — analysis from Kathmandu.",
    },
  },
  {
    id: "cat-sports",
    slug: "sports",
    labels:         { ne: "खेलकुद",         en: "Sports" },
    seoTitle: {
      ne: "खेलकुद समाचार — द पोलिटिकल रिभ्यू",
      en: "Sports News & Coverage — The Political Review",
    },
    seoDescription: {
      ne: "नेपाली क्रिकेट, फुटबल र अन्य राष्ट्रिय खेलकुदका प्रमुख समाचार र विश्लेषण।",
      en: "Coverage and analysis of Nepali cricket, football and other national sport — straight from the scene.",
    },
  },
];

export const getCategory = (slug) =>
  CATEGORIES.find((c) => c.slug === slug) || null;

export const VALID_CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);
