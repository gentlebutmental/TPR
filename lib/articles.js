// =============================================================
// ARTICLES — bilingual content model.
//
// Shape:
//   article = {
//     id, category, status, isFeatured, isBreaking,
//     publishedAt, updatedAt, author, heroImage, tags,
//     translations: {
//       ne: { title, slug, excerpt, body, imageAlt, seoTitle, seoDescription,
//             facebookCaption, facebookHook, facebookHashtags, publishStatus },
//       en: { ...same shape... }   // or null if translation does not exist
//     }
//   }
//
// publishStatus per-language: 'published' | 'draft' | 'missing'
// =============================================================

export const ARTICLES = [
  {
    id: "art-federal-reform-2025",
    category: "national",
    status: "published",
    isFeatured: true,
    isBreaking: true,
    publishedAt: "2025-06-18T08:30:00+05:45",
    updatedAt: "2025-06-18T11:12:00+05:45",
    author: "Ramesh K. Bista",
    heroImage: "/images/hero.jpg",
    tags: ["civil-service", "reform", "singha-durbar", "federalism"],
    translations: {
      ne: {
        title: "सरकारले निजामती सेवा सुधारको नयाँ समयतालिका सार्वजनिक गर्यो",
        slug: "nijamati-sewa-sudhar-samayatalika",
        excerpt:
          "मन्त्रिपरिषदले संघीय र प्रदेशस्तरीय निजामती सेवा पुनःसंरचनाका लागि तीन वर्षे कार्ययोजना स्वीकृत गरेको छ। योजनामा चरणबद्ध नियुक्ति सुधार र कार्यसम्पादनमा आधारित बढुवा प्रणाली समावेश छन्।",
        body: [
          "सिंहदरबारमा बिहिबार बिहान बसेको मन्त्रिपरिषदले निजामती सेवा सुधारको तीन वर्षे योजना आज सार्वजनिक गर्यो। योजनाले संघीय र प्रदेशस्तरीय दुवै तहमा कार्यरत कर्मचारीहरूको संलग्नता, भर्ना प्रक्रिया र बढुवा आधारमा महत्त्वपूर्ण फेरबदल गर्ने प्रस्ताव गरेको छ।",
          "प्रथम चरणमा आगामी नौ महिनाभित्र रिक्त रहेका करिब साढे पआँच हजार स्थायी दरबन्दी छनौट प्रक्रियामा प्रवेश गराउने लक्ष्य रहेको छ। दोस्रो चरणमा कार्यसम्पादनमा आधारित बढुवा विधेयक संसदमा दर्ता गरिने र तेस्रो चरणमा प्रदेश तहसन्ग समन्वय गरेर दरबन्दी समायोजनमा जाने योजना छ।",
          "नीतिगत क्षेत्रका कम्तीमा तीन जना शीर्ष अधिकारीले शर्तसम्म आफ्नो नाम गोप्य राख्ने छोटकरीमा भनेका छन् — प्रदेश सरकारहरूसन्गको अनौपचारिक परामर्शविनाकै तयार गरिएको यो योजनाले कार्यान्वयनका चरणमा आइपर्ने राजनीतिक विवादको सम्भावना उच्च छ।",
          "प्रतिपक्षी दलहरूले योजनाको विस्तारित विवरण माग गरेका छन् भने निजामती सेवा संघले आगामी साताभित्र आफ्नो धारणा सार्वजनिक गर्ने भनेको छ।",
        ],
        imageAlt: "काठमाडौंको सिंहदरबार कम्प्लेक्सको हवाई दृश्य।",
        seoTitle:
          "निजामती सेवा सुधारको नयाँ समयतालिका — सरकारको तीन वर्षे योजनाको पूर्ण विवरण",
        seoDescription:
          "मन्त्रिपरिषदले स्वीकृत गरेको तीन वर्षे निजामती सेवा सुधार योजनाका प्रमुख बुँदा, चुनौती र राजनीतिक अर्थ— द पोलिटिकल रिभ्यूको विशेष रिपोर्ट।",
        facebookCaption:
          "सरकारले निजामती सेवा सुधारको तीन वर्षे योजना सार्वजनिक गर्यो — चरणबद्ध भर्ना, कार्यसम्पादन बढुवा र प्रदेशस्तरको समायोजन। पूर्ण विश्लेषण यहाँः",
        facebookHook: "योजनामा छुटेको तीन कुरा — पढ्नाले बुझ्नुहुनेछ।",
        facebookHashtags: ["#निजामतीसेवा", "#सुधार", "#सिंहदरबार", "#पोलिटिकलरिभ्यू"],
        publishStatus: "published",
      },
      en: {
        title: "Government announces new public service reform timeline",
        slug: "public-service-reform-timeline",
        excerpt:
          "The Council of Ministers has endorsed a three-year roadmap to restructure federal and provincial civil service, with phased hiring reforms and performance-based promotions.",
        body: [
          "The Council of Ministers, meeting in Singha Durbar on Thursday morning, unveiled a three-year roadmap to overhaul Nepal's civil service. The plan proposes substantive changes to recruitment, promotion criteria and staffing at both the federal and provincial levels.",
          "In the first phase, the government aims to move roughly 5,500 vacant permanent positions into competitive hiring within nine months. A performance-based promotion bill is scheduled to be tabled in parliament in the second phase, with provincial alignment to follow.",
          "At least three senior policy officials, speaking on condition of anonymity, acknowledged that the plan was drafted without formal consultation with the provinces — raising the likelihood of political friction once implementation begins.",
          "Opposition parties have demanded a detailed breakdown of the roadmap, while the Civil Service Union has said it will publish its own position within a week.",
        ],
        imageAlt: "Aerial view of the Singha Durbar complex in Kathmandu.",
        seoTitle:
          "Nepal Civil Service Reform Timeline — Government's 3-Year Plan Explained",
        seoDescription:
          "The Political Review's report on the Council of Ministers' newly approved three-year civil service reform roadmap: key provisions, hiring phases and political risks.",
        facebookCaption:
          "The government has just laid out a 3-year plan to overhaul Nepal's civil service. Here's what it actually contains — and what's missing.",
        facebookHook: "Three things inside the reform plan that nobody is talking about.",
        facebookHashtags: ["#CivilService", "#Reform", "#SinghaDurbar", "#PoliticalReview"],
        publishStatus: "published",
      },
    },
  },
  {
    id: "art-regional-diplomacy-2025",
    category: "international",
    status: "published",
    isFeatured: false,
    isBreaking: false,
    publishedAt: "2025-06-17T16:10:00+05:45",
    updatedAt: "2025-06-17T17:20:00+05:45",
    author: "Sushma Rai",
    heroImage: "/images/mountain-range.jpg",
    tags: ["diplomacy", "india", "china", "foreign-policy"],
    translations: {
      ne: {
        title:
          "छिमेकी समीकरण बदलिँदै जाँदा नेपालले क्षेत्रीय कूटनीतिक प्राथमिकता पुनरावलोकन गर्दै",
        slug: "kshetriya-kutaniti-punarvalokan",
        excerpt:
          "नयाँ दिल्ली र बेइजिङमा आएका राजनीतिक परिवर्तनका बीच काठमाडौंले व्यापार मार्ग, सीमा व्यवस्थापन र बहुपक्षीय सहभागितामा आफ्नो परराष्ट्र नीतिलाई पुनरावलोकन गर्दै छ।",
        body: [
          "परराष्ट्र मन्त्रालयभित्रै भइरहेका श्रृङ्खलाबद्ध बैठकहरूले देखाएको छ — काठमाडौंले अब छिमेकी नीतिलाई मात्र प्रतिक्रियात्मक रूपमा लिनुपर्ने अवस्था स्वीकार्न छोड्दै छ।",
          "प्रमुख जोखिम रहेका तीन क्षेत्र — उत्तर र दक्षिणको व्यापार मार्ग, कम्प्लेक्स सीमा व्यवस्थापन, र अन्तर्राष्ट्रिय मंचमा नेपालको उपस्थिति — लाइ पुनःनर्माण गर्ने अनौपचारिक प्रयास समत्वमा छन्।",
        ],
        imageAlt: "हिमालय श्रृङ्खला—नेपालको उत्तरी सीमाको दृश्य।",
        seoTitle:
          "नेपालको क्षेत्रीय कूटनीतिक प्राथमिकता पुनरावलोकनमा — विश्लेषण",
        seoDescription:
          "भारत र चीनमा भएका राजनीतिक परिवर्तनका बीच नेपालको परराष्ट्र नीति कसरी पुनर्निर्माण हुँदैछ सम्बन्धी द पोलिटिकल रिभ्यूको विश्लेषण।",
        facebookCaption:
          "छिमेकीमा सबै कुरा बदलिंदैछ — तर काठमाडौंले के गर्दैछ? भेटो, नोट र सारांश—सबै यहाँ।",
        facebookHook: "सारांशमा — तीन संदेश, एउटा नयाँ नीतिगत दिशा।",
        facebookHashtags: ["#कूटनीति", "#परराष्ट्रनीति", "#छिमेकी"],
        publishStatus: "published",
      },
      en: {
        title: "Nepal reviews regional diplomatic priorities as neighborhood shifts",
        slug: "regional-diplomatic-priorities-review",
        excerpt:
          "With fresh political transitions in New Delhi and Beijing, Kathmandu is quietly recalibrating its foreign policy posture on trade corridors, border management and multilateral engagement.",
        body: [
          "A series of closed-door meetings inside the Ministry of Foreign Affairs this week suggests that Kathmandu is no longer willing to treat its neighborhood policy as purely reactive.",
          "Three areas are in active review: trade corridors to the north and south, complex border management on multiple fronts, and Nepal's posture at regional and multilateral forums.",
        ],
        imageAlt: "The Himalayan range along Nepal's northern border.",
        seoTitle: "Nepal's Regional Diplomacy in Review — Analysis",
        seoDescription:
          "How Kathmandu is quietly recalibrating its foreign policy as New Delhi and Beijing shift — analysis from The Political Review.",
        facebookCaption:
          "The neighborhood is changing. Is Nepal's foreign policy keeping up? Our breakdown of this week's quiet recalibration inside the Ministry of Foreign Affairs.",
        facebookHook: "Three pressure points. One quiet policy shift.",
        facebookHashtags: ["#Nepal", "#Diplomacy", "#ForeignPolicy"],
        publishStatus: "published",
      },
    },
  },
  {
    id: "art-cricket-t20-prep-2025",
    category: "sports",
    status: "published",
    isFeatured: false,
    isBreaking: false,
    publishedAt: "2025-06-16T12:00:00+05:45",
    updatedAt: "2025-06-16T12:40:00+05:45",
    author: "Anjali Shrestha",
    heroImage: "/images/gathering.jpg",
    tags: ["cricket", "t20", "national-team"],
    translations: {
      ne: {
        title:
          "राष्ट्रिय क्रिकेट टोलीले आगामी टी-२० प्रतियोगिताको तयारी सुरु गर्यो",
        slug: "cricket-team-t20-tayari",
        excerpt:
          "मुख्य प्रशिक्षक मोन्टी देसाईले टी-२० छनौट प्रतियोगिताअघि २० खेलाडीको तयारी टोली सार्वजनिक गरेका छन्, जसमा तीन नयाँ अनुहारले पहिलो पटक राष्ट्रिय टोलीमा ठाउँ पाएका छन्।",
        body: [
          "आगामी टी-२० विश्वकप छनौट प्रतियोगिताका लागि आज सार्वजनिक गरिएको २० जना खेलाडीको तयारी टोलीमा आठ जना अनुभवी र तीन जना नयाँ खेलाडी परेका छन्। बांकी नौ जना आ‑टीम र घरेलु सर्किटबाट छनौट गरिएका छन्।",
          "प्रशिक्षक देसाईले भनेका छन् — साङु र व्यक्तिगत अनुभवको सन्तुलित मिश्रण टोलीको लामो योजनाको आधार हो। छनौट चरणमा जानुअघि टोलीले पोखरामा दश‑दिने अभ्यास क्याम्प गर्नेछ।",
        ],
        imageAlt: "नेपाली खेलाडीहरूको अभ्यासको दृश्य।",
        seoTitle: "नेपाली क्रिकेट टोलीको टी-२० तयारी — पूर्ण टोली घोषणा",
        seoDescription:
          "टी-२० छनौट प्रतियोगिताअघि प्रशिक्षक मोन्टी देसाईले सार्वजनिक गरेको नेपाली क्रिकेट टोली र नयाँ चहराहरूको पूर्ण विवरण।",
        facebookCaption:
          "२० जनाको तयारी टोली, तीन नयाँ अनुहार — नेपाली क्रिकेट टी-२० प्रतियोगिताको तयारीमा। पूर्ण सूची यहाँः",
        facebookHook: "चोटपटक र कोहलीपछिको नयाँ पीढी — को को आए?",
        facebookHashtags: ["#नेपालीक्रिकेट", "#टी२०"],
        publishStatus: "published",
      },
      en: {
        title: "National cricket team begins preparation for upcoming T20 tournament",
        slug: "cricket-team-t20-preparation",
        excerpt: "",
        body: [],
        imageAlt: "",
        seoTitle: "",
        seoDescription: "",
        facebookCaption: "",
        facebookHook: "",
        facebookHashtags: [],
        publishStatus: "missing",
      },
    },
  },
];

// -------------------------------------------------------------
// Helpers
// -------------------------------------------------------------
export const getTranslation = (article, lang) =>
  article && article.translations ? article.translations[lang] || null : null;

export const hasTranslation = (article, lang) => {
  const t = getTranslation(article, lang);
  return !!(t && t.publishStatus === "published" && t.title && t.slug);
};

export const getPublishedArticles = (lang) =>
  ARTICLES.filter((a) => hasTranslation(a, lang));

export const getArticlesByCategory = (lang, categorySlug) =>
  getPublishedArticles(lang).filter((a) => a.category === categorySlug);

export const getFeaturedArticle = (lang) => {
  const published = getPublishedArticles(lang);
  return published.find((a) => a.isFeatured) || published[0] || null;
};

export const getArticleBySlug = (lang, slug) => {
  return (
    ARTICLES.find((a) => {
      const t = getTranslation(a, lang);
      return t && t.slug === slug;
    }) || null
  );
};

// For hreflang: find the alternate-language slug for an article, if present.
export const getAlternateSlug = (article, alternateLang) => {
  const t = getTranslation(article, alternateLang);
  if (!t) return null;
  if (t.publishStatus !== "published") return null;
  return t.slug || null;
};
