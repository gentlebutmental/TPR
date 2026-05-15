// =============================================================
// SEED ARTICLES — initial bilingual content for the prototype.
//
// This is the single source of truth that ships with the app.
// At runtime, `mockArticlesRepository` may overlay localStorage
// edits/creations on top of this seed.
//
// Article shape:
//   {
//     id, category, status, isFeatured, isBreaking,
//     publishedAt, updatedAt, author, heroImage, tags,
//     translations: {
//       ne: { title, slug, excerpt, body, imageAlt, seoTitle, seoDescription,
//             facebookCaption, facebookHook, facebookHashtags, publishStatus },
//       en: { ...same shape... }
//     }
//   }
//
// Per-language publishStatus: 'published' | 'draft' | 'missing'
// =============================================================

export const SEED_ARTICLES = [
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
          "प्रथम चरणमा आगामी नौ महिनाभित्र रिक्त रहेका करिब साढे पाँच हजार स्थायी दरबन्दी छनौट प्रक्रियामा प्रवेश गराउने लक्ष्य रहेको छ। दोस्रो चरणमा कार्यसम्पादनमा आधारित बढुवा विधेयक संसदमा दर्ता गरिने र तेस्रो चरणमा प्रदेश तहसन्ग समन्वय गरेर दरबन्दी समायोजनमा जाने योजना छ।",
          "## What the timeline actually proposes",
          "सरकारले प्रस्ताव गरेको योजनाका तीन प्रमुख खम्बा छन्। पहिलो, संघीय निजामती सेवा ऐनमा भर्ना सम्बन्धी संशोधन ल्याइने भनिएको छ। यसले लोकसेवा आयोगलाई थप अधिकार दिने र दरबन्दी विवरण सार्वजनिक रूपमै प्रकाशन गर्ने व्यवस्था गर्नेछ। दोस्रो खम्बा कार्यसम्पादन मूल्यांकनमा आधारित बढुवा हो — हाल वरिष्ठतामा आधारित बढुवालाई क्रमशः कार्यनिष्पादन सूचकमा रूपान्तरण गरिनेछ।",
          "तेस्रो र राजनीतिक रूपमा सबैभन्दा संवेदनशील बुँदा भनेको प्रदेश तहसन्गको दरबन्दी समायोजन हो। संविधानले प्रदेशलाई आफ्नो निजामती सेवा सञ्चालन गर्ने अधिकार दिए पनि व्यवहारमा अहिलेसम्म संघले नै कर्मचारी खटाउँदै आएको छ। नयाँ योजनाले यो असन्तुलनलाई २०२८ सम्ममा संशोधन गर्ने लक्ष्य लिएको छ।",
          "## Why the provinces are uneasy",
          "योजनाको ड्राफ्ट तयार गर्ने प्रक्रियामा कुनै पनि प्रदेश सरकार औपचारिक रूपमा संलग्न गराइएको थिएन — यो तथ्य आफैंमा गम्भीर राजनीतिक संकेत हो। तीन प्रदेशका मुख्यमन्त्रीहरूसँग द पोलिटिकल रिभ्यूले गरेको अनौपचारिक कुराकानीमा सबैले 'योजनाको अन्तिम मस्यौदा आइसकेपछि मात्र थाहा पाइयो' भनेर असन्तुष्टि व्यक्त गरेका छन्।",
          "विशेषगरी सुदूरपश्चिम र कर्णाली प्रदेशका अधिकारीहरूले 'कर्मचारी समायोजनमा भौगोलिक न्यायलाई नजर अन्दाज गरिएको' दाबी गरेका छन्। यी दुई प्रदेशमा अहिलेसम्म स्थायी कर्मचारी संख्या तोकिएको दरबन्दीको करिब ६० प्रतिशतमात्रै छ — अरू प्रदेशको तुलनामा यो उच्च न्यूनता हो।",
          "## The fiscal cost few are discussing",
          "योजनाले उल्लेख नगरेको तर कार्यान्वयनमा अनिवार्य देखिने प्रश्न हो — यो सुधारको आर्थिक भार कति हुनेछ? निजामती किताबखानाका पूर्व अधिकारीहरूको प्रारम्भिक अनुमानमा तीन वर्षभरि अतिरिक्त खर्च करिब रु. १८ देखि २२ अर्ब पुग्न सक्छ। यो रकम कहाँबाट जुटाउने भन्ने स्पष्ट योजना अहिलेसम्म सार्वजनिक भएको छैन।",
          "अर्थमन्त्रालयका एक उच्च अधिकारीका अनुसार, 'सुधार आफैंमा खराब छैन, तर यसको लागि बजेटीय आधार तयार नगरीकन घोषणा गर्नु जोखिमपूर्ण निर्णय हो।' आगामी आर्थिक वर्षको बजेट वक्तव्यमा यो विषय कसरी समेटिनेछ भन्नेले योजनाको गाम्भीर्यता थप स्पष्ट पार्नेछ।",
          "## What happens next",
          "मन्त्रिपरिषदको निर्णय अनुसार सम्बन्धित मन्त्रालयहरूले आगामी ३० दिनभित्र विस्तृत कार्ययोजना पेश गर्नुपर्ने छ। संसदको अर्को अधिवेशनमा निजामती सेवा सुधार सम्बन्धी अध्यादेश पनि प्रस्तुत हुने सम्भावना छ — तर त्यसका लागि प्रतिपक्षी दलहरूको न्यूनतम सहमति आवश्यक पर्नेछ।",
          "नीतिगत क्षेत्रका कम्तीमा तीन जना शीर्ष अधिकारीले आफ्नो नाम गोप्य राख्ने शर्तमा भनेका छन् — प्रदेश सरकारहरूसँगको अनौपचारिक परामर्शविनाकै तयार गरिएको यो योजनाले कार्यान्वयनका चरणमा आइपर्ने राजनीतिक विवादको सम्भावना उच्च छ। यो विवाद कुनै हल्का राजनीतिक प्रकरण होइन — यो संविधानले प्रत्याभूत गरेको प्रदेश अधिकारको परीक्षा हो।",
          "प्रतिपक्षी दलहरूले योजनाको विस्तारित विवरण माग गरेका छन् भने निजामती सेवा संघले आगामी साताभित्र आफ्नो धारणा सार्वजनिक गर्ने भनेको छ। मुख्य प्रतिपक्षी दलले संसदमा यो योजनाबारे विशेष छलफलको माग गरेको छ। यदि सरकारले उक्त मागलाई स्वीकार गर्यो भने आगामी अधिवेशनको सुरुवात नै निजामती सेवा सुधारको बहसले हुनेछ।",
          "द पोलिटिकल रिभ्यूले यो श्रृंखलाको अर्को अंकमा प्रत्येक प्रदेशको दृष्टिकोण विस्तृत रूपमा प्रस्तुत गर्नेछ। हामीले सातवटै प्रदेशका मुख्य सचिवहरूसँग पनि औपचारिक प्रतिक्रिया मागेका छौं। यो योजना अहिले कागजमा छ। वास्तविक प्रशासनिक संरचनासँग यसको भेट कस्तो हुन्छ भन्ने प्रश्नले आगामी तीन वर्षको दिशा निर्धारण गर्नेछ।",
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
          "In the first phase, the government aims to move roughly 5,500 vacant permanent positions into competitive hiring within nine months. A performance-based promotion bill is scheduled to be tabled in parliament in the second phase, with provincial alignment to follow in the third.",
          "## What the timeline actually proposes",
          "The roadmap rests on three pillars. First, the federal Civil Service Act will be amended to give the Public Service Commission expanded authority over recruitment and to require public disclosure of vacancy data in machine-readable form. Officials briefed on the draft say the disclosure clause alone could change how civil-service reform is debated in the country, because for the first time citizens, journalists and researchers would have a structured view of where positions sit empty and where they sit overstaffed.",
          "The second pillar is the long-discussed move away from seniority-based promotion. Under the new framework, an officer's promotion cycle would be tied to performance indicators set jointly by the line ministry and the Public Service Commission. Annual evaluations would be conducted by a three-person panel — one ministry representative, one commission nominee, and one independent assessor drawn from a roster maintained by the National Human Rights Commission.",
          "The third pillar, and the most politically sensitive, is staffing alignment with the provinces. Although the constitution grants each province authority to run its own civil service, the federal government has continued to deploy officers from Kathmandu to provincial offices since federalism was operationalised. The new timeline sets a 2028 deadline to correct that imbalance — a deadline that is technically ambitious and politically fragile.",
          "## Why the provinces are uneasy",
          "No provincial government was formally consulted during the drafting process — a fact that is in itself a significant political signal. In off-the-record conversations with The Political Review, the chief ministers of three provinces said they learned of the final draft only after it had been tabled with the Council of Ministers. \"We have been told this is a federal subject,\" one chief minister said, \"but the consequences fall on us. That is not how a federal civil service is supposed to work.\"",
          "Officials in Sudurpaschim and Karnali, two provinces with the lowest fill rates of permanent positions, have argued that the plan does not adequately account for geographic equity. In both provinces, permanent staffing is currently around 60 percent of sanctioned positions — a deficit that is materially higher than in other provinces and that produces visible gaps in service delivery, especially in health and education.",
          "Provincial leaders also point out that the timeline introduces a new appointment review board at the federal level without specifying how its decisions will be reconciled with provincial autonomy. \"If the federal board can effectively veto our hiring decisions,\" a senior provincial official told us, \"then the constitutional separation becomes ceremonial.\"",
          "## The fiscal cost few are discussing",
          "Conspicuously absent from the document is any detailed estimate of what the reform will cost. Former officials at the Civil Service Records Office estimate the additional outlay over the three-year window at NPR 18 to 22 billion — a figure that includes salary adjustments, the new evaluation infrastructure, and transitional support for officers who choose to opt out of federal service to take provincial appointments.",
          "Where that money will come from has not been publicly stated. A senior official at the Finance Ministry, speaking on condition of anonymity, framed the concern crisply: \"The reform itself is not a bad idea. Announcing it without a fiscal foundation is.\" The next budget statement, expected in mid-July, will be the first real test of how seriously the government intends to fund what it has just promised.",
          "There is also a secondary cost that the document does not address at all: the institutional cost of changing how promotions work in a system where seniority has, for decades, been the primary signal of fairness. Performance-based promotion in theory rewards merit; in practice it requires evaluation systems that few line ministries currently possess. Until those systems are built, the new framework risks creating perceptions of arbitrary promotion that could damage morale more than the existing system.",
          "## What happens next",
          "Under the Council's decision, each line ministry has 30 days to submit a detailed implementation plan. The Civil Service Act amendment is expected to be tabled in the next parliamentary session, which means the opposition will have its first formal opportunity to either back the reform or stall it. Senior opposition figures have so far indicated qualified support — they want the broad direction but are uneasy about the speed.",
          "At least three senior policy officials, speaking on condition of anonymity, acknowledged that the plan was drafted without formal consultation with the provinces — raising the likelihood of political friction once implementation begins. Opposition parties have demanded a detailed breakdown of the roadmap, while the Civil Service Union has said it will publish its own position within a week.",
          "The Political Review will continue to track this story across both languages, with separate dispatches on the provincial response, the fiscal architecture, and the politics inside the Public Service Commission. For now, the timeline exists on paper. Whether it survives contact with the country's actual civil service is the question that will define the next three years.",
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

  // ── NEW SEED ARTICLES ──────────────────────────────────────

  {
    // National · NE published / EN draft (drafted, not yet public in EN)
    id: "art-monsoon-disaster-2025",
    category: "national",
    status: "published",
    isFeatured: false,
    isBreaking: false,
    publishedAt: "2025-06-15T09:00:00+05:45",
    updatedAt: "2025-06-15T14:25:00+05:45",
    author: "Sushma Rai",
    heroImage: "/images/security.jpg",
    tags: ["monsoon", "disaster", "ndrrma", "preparedness"],
    translations: {
      ne: {
        title:
          "मनसुनको पूर्वसन्ध्यामा प्रदेश सरकारहरूको विपद् तयारी असमान — एनडीआरआरएमएको रिपोर्ट",
        slug: "monsoon-bipad-tayari-pradesh-asaman",
        excerpt:
          "राष्ट्रिय विपद् जोखिम न्यूनीकरण तथा व्यवस्थापन प्राधिकरणको आन्तरिक रिपोर्टले बागमती र मधेस प्रदेशलाई बाहेक गर्दा अरु पाँच प्रदेशको मनसुन तयारी ‘अपर्याप्त’ देखाएको छ।",
        body: [
          "एनडीआरआरएमएले बुधबार सरकारलाई बुझाएको आन्तरिक रिपोर्टअनुसार, सात प्रदेशमध्ये पाँचमा खोज तथा उद्धार सामग्री पर्याप्त मात्रामा अद्यावधिक छैनन् र पूर्वचेतावनी प्रणालीहरूमा रहेको कमजोरी अझै कायम छ।",
          "रिपोर्टले विशेष गरी कर्णाली र सुदूरपश्चिम प्रदेशका पहिरो जोखिम क्षेत्रमा रहेका बस्तीहरूको स्थानान्तरण योजनामा प्रगति देखिनुपर्ने बताएको छ। मधेस र बागमतीले भने अघिल्लो वर्षको तुलनामा उल्लेख्य सुधार देखाएका छन्।",
          "गृह मन्त्रालयका एक उच्च अधिकारीले छोटकरीमा भनेका छन् — आगामी १५ दिनभित्र प्रदेशस्तरीय समीक्षा बैठक सम्पन्न गरी आपत्कालीन बजेट निकासाको विकल्पमा निर्णय हुनेछ।",
        ],
        imageAlt: "नेपालका पहाडी जिल्लामा मनसुनताका सुरक्षाकर्मीले उद्धार कार्य गर्दै।",
        seoTitle: "मनसुन विपद् तयारी असमान — एनडीआरआरएमए रिपोर्ट",
        seoDescription:
          "मनसुनको पूर्वसन्ध्यामा प्रदेशस्तरीय विपद् तयारीमा देखिएको असमानता र एनडीआरआरएमएले औंल्याएका कमजोरीहरूको द पोलिटिकल रिभ्यू विश्लेषण।",
        facebookCaption:
          "मनसुन सुरु हुन लाग्दा पाँच प्रदेश ‘अपर्याप्त’ तयार छन् — एनडीआरआरएमएको आन्तरिक रिपोर्टले देखाएको कुरा। पूर्ण विवरण यहाँ।",
        facebookHook: "हरेक वर्षजस्तै, यो वर्ष पनि — तर अहिले प्रमाणसहित।",
        facebookHashtags: ["#मनसुन", "#विपद्", "#तयारी", "#पोलिटिकलरिभ्यू"],
        publishStatus: "published",
      },
      en: {
        title: "Provincial monsoon preparedness uneven, NDRRMA flags five provinces",
        slug: "monsoon-preparedness-uneven-five-provinces",
        excerpt:
          "An internal NDRRMA report finds search-and-rescue stocks outdated and early-warning systems weak across five of seven provinces, just days before monsoon onset.",
        body: [
          "Draft — to be reviewed by the desk before publication.",
          "The internal NDRRMA assessment, submitted to government this week, rates five of the country's seven provinces as 'inadequately prepared' for the 2025 monsoon, citing outdated search-and-rescue equipment and persistent gaps in early-warning systems.",
          "Karnali and Sudurpaschim are flagged for slow progress on relocating settlements in landslide-prone zones; Bagmati and Madhesh, by contrast, show meaningful year-on-year improvement.",
        ],
        imageAlt: "Security personnel on a rescue exercise in a hill district during monsoon.",
        seoTitle: "Nepal Monsoon Preparedness 2025 — NDRRMA Report Findings",
        seoDescription:
          "NDRRMA's internal assessment of provincial monsoon readiness, the gaps in early-warning systems, and what the government plans to do next.",
        facebookCaption:
          "Five provinces are 'inadequately prepared' for monsoon, NDRRMA's internal report says. Here's where the gaps are — and who's actually ready.",
        facebookHook: "Same warning, every year. This time, with receipts.",
        facebookHashtags: ["#Monsoon", "#DisasterPrep", "#Nepal"],
        publishStatus: "draft",
      },
    },
  },

  {
    // National · NE published / EN published — both languages
    id: "art-budget-debate-2025",
    category: "national",
    status: "published",
    isFeatured: false,
    isBreaking: false,
    publishedAt: "2025-06-14T19:45:00+05:45",
    updatedAt: "2025-06-14T20:30:00+05:45",
    author: "Ramesh K. Bista",
    heroImage: "/images/parliament.jpg",
    tags: ["budget", "parliament", "fiscal", "economy"],
    translations: {
      ne: {
        title:
          "बजेट बहसमा प्रतिपक्षको कडा प्रश्न — पुँजीगत खर्च लक्ष्य फेरि पनि उच्च छ?",
        slug: "budget-bahas-pratipakh-prashna",
        excerpt:
          "अर्थमन्त्रीले संसद्मा प्रस्तुत गरेको आगामी आर्थिक वर्षको बजेटमा पुँजीगत खर्च लक्ष्य पुनः उच्च राखिएकोले प्रतिपक्षले ‘अव्यावहारिक प्राथमिकता’ भन्दै आलोचना गरेको छ।",
        body: [
          "अर्थमन्त्रीले प्रस्तुत गरेको आगामी आर्थिक वर्षको बजेटमा पुँजीगत खर्च लक्ष्य कुल बजेटको करिब २२ प्रतिशत राखिएको छ। पछिल्ला तीन आर्थिक वर्षमा यो शीर्षकको खर्च निकै कम भएकोले प्रतिपक्षले ‘अति महत्त्वाकांक्षी र अव्यावहारिक’ संज्ञा दिएको छ।",
          "नेपाल कांग्रेस र राप्रपाका सांसदहरूले बजेट बहसमा भने — सरकारले यथार्थमा कति खर्च हुन्छ भन्ने आधारमा होइन, राजनीतिक सन्देशका आधारमा लक्ष्य तय गरेको छ। सत्तारुढ दलले लक्ष्य उच्च राख्नु ‘विकास नीतिको दिशासन्केत’ भएको प्रतिवाद गरेको छ।",
        ],
        imageAlt: "संसद् भवनभित्रको दृश्य।",
        seoTitle: "बजेट २०८२/८३ — पुँजीगत खर्च लक्ष्यको बहस",
        seoDescription:
          "आगामी आर्थिक वर्षको बजेटमा प्रस्तावित पुँजीगत खर्च लक्ष्यको राजनीतिक र वित्तीय अर्थ — द पोलिटिकल रिभ्यू विश्लेषण।",
        facebookCaption:
          "बजेटमा फेरि उही पुरानो प्रश्न — पुँजीगत खर्चको लक्ष्य लेखिएको देखिए जति वास्तवमा खर्च हुँदैन। यो वर्ष फरक हुन्छ?",
        facebookHook: "लक्ष्य र खर्चबीचको तीन वर्षे खाडल यहाँ छ।",
        facebookHashtags: ["#बजेट", "#संसद", "#अर्थनीति"],
        publishStatus: "published",
      },
      en: {
        title:
          "Opposition presses budget debate over capital spending target",
        slug: "opposition-budget-debate-capital-spending",
        excerpt:
          "The Finance Minister's new fiscal-year budget pegs capital spending at roughly 22% of total outlay — a target the opposition calls 'aspirational political messaging' rather than realistic policy.",
        body: [
          "The new fiscal-year budget tabled by the Finance Minister sets the capital expenditure target at roughly 22% of total outlay. Given that actual capital spending has consistently underperformed in the last three fiscal years, opposition lawmakers have called the figure 'aspirational political messaging' rather than realistic policy.",
          "Nepali Congress and RPP MPs argued during the floor debate that the government has prioritised optics over delivery capacity. Ruling-party speakers countered that an ambitious target functions as a 'directional signal' for the development pipeline.",
        ],
        imageAlt: "Inside view of Nepal's Federal Parliament building.",
        seoTitle: "Nepal Budget 2025/26 — Capital Spending Debate",
        seoDescription:
          "What the new budget's capital expenditure target means in political and fiscal terms — analysis from The Political Review.",
        facebookCaption:
          "The same old budget question, again: capital spending targets look big on paper but rarely materialise. Will this year be any different?",
        facebookHook: "The 3-year gap between targets and actual spending — laid out.",
        facebookHashtags: ["#Budget", "#Parliament", "#Nepal"],
        publishStatus: "published",
      },
    },
  },

  {
    // International · NE missing / EN published (only English available)
    id: "art-belt-road-corridor-2025",
    category: "international",
    status: "published",
    isFeatured: false,
    isBreaking: false,
    publishedAt: "2025-06-13T11:00:00+05:45",
    updatedAt: "2025-06-13T11:00:00+05:45",
    author: "Anjali Shrestha",
    heroImage: "/images/himalayas.jpg",
    tags: ["china", "belt-and-road", "infrastructure", "trans-himalaya"],
    translations: {
      ne: {
        title: "",
        slug: "",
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
      en: {
        title:
          "Trans-Himalayan corridor: what Beijing's revised plan changes for Kathmandu",
        slug: "trans-himalayan-corridor-beijing-revised",
        excerpt:
          "China's updated Belt-and-Road planning document, circulated to partner capitals last week, recasts the Trans-Himalayan corridor's financing terms — and shifts more risk to host governments.",
        body: [
          "China's latest Belt-and-Road planning revision, shared with partner capitals last week, materially alters the financing structure of the Trans-Himalayan Multi-Dimensional Connectivity Network. The revision narrows the scope of concessional lending and broadens the conditions under which host governments must absorb cost overruns.",
          "For Kathmandu, the practical implication is that any acceleration of the Keyrung–Kathmandu rail feasibility study now arrives with a heavier fiscal contingent liability than the 2017 framework implied. Officials at the Ministry of Finance, who reviewed the document on background, said a fresh debt-sustainability scenario is being prepared before any political endorsement.",
          "Diplomats in both capitals expect the formal exchange of views during the next round of the Joint Commission, which is now likely to slip to the autumn.",
        ],
        imageAlt: "Snow-clad Himalayan ridges along the Nepal–China frontier.",
        seoTitle: "Trans-Himalayan Corridor — China's Revised BRI Plan and Nepal",
        seoDescription:
          "Beijing's updated Belt-and-Road planning revision shifts financing risk to host governments. What it means for Nepal's Trans-Himalayan rail ambitions.",
        facebookCaption:
          "Beijing has quietly rewritten parts of its Belt-and-Road playbook. For Nepal, the cost of an ambitious Trans-Himalayan rail just got harder to swallow.",
        facebookHook: "The fine print Kathmandu can't ignore.",
        facebookHashtags: ["#BRI", "#Nepal", "#China", "#TransHimalaya"],
        publishStatus: "published",
      },
    },
  },

  {
    // National · NE published / EN missing
    id: "art-judiciary-appointments-2025",
    category: "national",
    status: "published",
    isFeatured: false,
    isBreaking: false,
    publishedAt: "2025-06-12T15:30:00+05:45",
    updatedAt: "2025-06-12T15:30:00+05:45",
    author: "Ramesh K. Bista",
    heroImage: "/images/durbar-square.jpg",
    tags: ["judiciary", "appointments", "supreme-court", "constitutional-council"],
    translations: {
      ne: {
        title:
          "संवैधानिक परिषद्को विशेष बैठक — सर्वोच्चका रिक्त पदमा सिफारिसको तयारी",
        slug: "samvaidhanik-parishad-baithak-sarvocch-niyukti",
        excerpt:
          "प्रधानन्यायाधीशको अध्यक्षतामा बस्ने संवैधानिक परिषद्को विशेष बैठकले सर्वोच्च अदालतका तीन रिक्त पदमा सिफारिसको प्रक्रिया अघि बढाउने तयारी गरिरहेको छ।",
        body: [
          "संवैधानिक परिषद्को विशेष बैठक यही साता बस्न लागेको छ। बैठकले सर्वोच्च अदालतमा रिक्त रहेका तीन पदमा न्यायाधीश सिफारिसको प्रक्रिया अघि बढाउनेछ।",
          "स्रोतका अनुसार, परिषद्ले अघिल्ला बैठकहरूमा तयार गरिएको छोटो सूचीमा थप दुई नाम राख्ने सम्भावना उच्च छ। न्यायपरिषद्को सिफारिस सूचीसन्ग आधिकारिक मिलान आगामी हप्ताभित्र हुनेछ।",
        ],
        imageAlt: "हनुमानढोका दरबार स्क्वायरको दृश्य।",
        seoTitle:
          "संवैधानिक परिषद् बैठक — सर्वोच्चका रिक्त पदहरूमा सिफारिस तयारी",
        seoDescription:
          "सर्वोच्च अदालतका रिक्त न्यायाधीश पदमा संवैधानिक परिषद्को सिफारिस प्रक्रियाको पछाडिको कथा — द पोलिटिकल रिभ्यू।",
        facebookCaption:
          "संवैधानिक परिषद्को विशेष बैठक यो हप्ता — सर्वोच्चका तीन रिक्त पदमा सिफारिस अघि बढ्न लाग्दा कुन नाम छनौटमा छन्?",
        facebookHook: "नाम सूचीमा थपिने सम्भाव्य दुई अनुहार।",
        facebookHashtags: ["#सर्वोच्च", "#न्यायाधीश", "#संवैधानिकपरिषद्"],
        publishStatus: "published",
      },
      en: {
        title: "",
        slug: "",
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

  {
    // Sports · NE draft / EN draft  → fully unpublished demo article
    id: "art-saff-football-2025",
    category: "sports",
    status: "draft",
    isFeatured: false,
    isBreaking: false,
    publishedAt: "2025-06-11T10:00:00+05:45",
    updatedAt: "2025-06-11T10:00:00+05:45",
    author: "Anjali Shrestha",
    heroImage: "/images/flag-himalayas.jpg",
    tags: ["football", "saff", "national-team"],
    translations: {
      ne: {
        title:
          "साफ च्याम्पियनसिप तयारी — कोचले अघिल्लो शिविरबाट दुई खेलाडी थप गरे",
        slug: "saff-tayari-kochle-khelaadi-thape",
        excerpt:
          "साफ च्याम्पियनसिपको तयारी शिविरमा दुई थप खेलाडीलाई समावेश गरिँदै, यद्यपि सूचीको अन्तिम रूप अझै सार्वजनिक भएको छैन।",
        body: [
          "मस्यौदा — सम्पादकीय समीक्षाअघिको प्रारम्भिक संस्करण।",
          "मुख्य प्रशिक्षकले अघिल्लो आन्तरिक शिविरको प्रदर्शनका आधारमा दुई थप खेलाडीलाई सम्भाव्य टोलीमा थपेका छन्। आधिकारिक सूची आगामी सोमबारसम्ममा सार्वजनिक हुने अपेक्षा छ।",
        ],
        imageAlt: "हिमालयको पृष्ठभूमिमा नेपालको झण्डा।",
        seoTitle: "साफ च्याम्पियनसिप तयारी — पछिल्लो टोली अद्यावधिक",
        seoDescription:
          "साफ च्याम्पियनसिपका लागि नेपाली राष्ट्रिय फुटबल टोलीको तयारी शिविरबाट पछिल्लो जानकारी।",
        facebookCaption: "",
        facebookHook: "",
        facebookHashtags: [],
        publishStatus: "draft",
      },
      en: {
        title: "SAFF preparation — coach adds two players after internal camp",
        slug: "saff-prep-coach-adds-players",
        excerpt:
          "Two more players have been added to the SAFF preparation pool after the internal camp, though the final list is yet to be publicly announced.",
        body: [
          "Draft — to be reviewed by sports desk.",
          "The head coach has added two players to the SAFF preparation pool based on performances during the most recent internal training camp. An official squad announcement is expected by Monday.",
        ],
        imageAlt: "Nepal's national flag with the Himalayas in the background.",
        seoTitle: "SAFF Preparation — Latest Squad Update",
        seoDescription:
          "Latest from Nepal's national football team's SAFF preparation camp.",
        facebookCaption: "",
        facebookHook: "",
        facebookHashtags: [],
        publishStatus: "draft",
      },
    },
  },
];
