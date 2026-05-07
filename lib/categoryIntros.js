// =============================================================
// CATEGORY INTROS — short editorial copy used on /[lang]/[category]
// pages, just above the article grid.
//
// Goal: give crawlers / AEO surfaces enough natural editorial
// context to understand what the section covers, without
// keyword-stuffing.
// =============================================================

export const CATEGORY_INTROS = {
  national: {
    ne: `यो खण्डमा संघीय सरकार, संसद, प्रदेशदेखि स्थानीय तहसम्मका नीति, निर्णय र शासकीय अभ्यासमा केन्द्रित रिपोर्टिङ र विश्लेषण समेटिन्छन्। प्रशासन, अर्थ, कानुन र सामाजिक सरोकारका विषयमा मुख्यधाराका समाचारभन्दा एक तह गहिरो — द पोलिटिकल रिभ्यूको राष्ट्रिय कभरेजले नीति र राजनीतिको बीचको खाडल कम गर्ने प्रयास गर्छ।`,
    en: `This section covers the federal government, Parliament, and policy-making across provincial and local layers — with reporting and analysis that goes one layer deeper than the daily news cycle. From civil-service reform to budget politics, economic decisions and constitutional questions, The Political Review's National desk tracks the decisions that shape how Nepal is actually governed.`,
  },
  international: {
    ne: `नेपालको कूटनीति, छिमेक नीति र विश्व राजनीतिमा हाम्रो स्थान बुझ्ने यो खण्ड। दिल्ली, बेइजिङ, वासिङ्टन र अन्य राजधानीमा हुने नीतिगत हलचलले नेपालमा पार्ने प्रत्यक्ष असरमा केन्द्रित विश्लेषण, घटनाक्रमको पृष्ठभूमि र सम्पादकीय व्याख्या यहाँ पाउनुहुनेछ।`,
    en: `Nepal does not exist in a vacuum. This section follows the diplomatic, economic and security currents that move between Kathmandu, Delhi, Beijing, Washington and beyond — and translates them into what they mean for Nepali readers, policymakers and businesses. Expect background, context and editorial interpretation, not wire-copy summaries.`,
  },
  sports: {
    ne: `राष्ट्रिय क्रिकेट, फुटबल र अन्य संगठित खेलकुदका प्रमुख घटनाक्रम, खेलाडी कथा र खेल नीतिमा हुने महत्त्वपूर्ण फेरबदलको कभरेज। मैदानभित्रको प्रदर्शनसँगै मैदानबाहिरको प्रशासन, संरचना र राजनीतिक हस्तक्षेपको पनि निकट परीक्षण।`,
    en: `Beyond the scoreboard. The Political Review's Sports desk follows Nepali cricket, football and the country's broader sporting institutions — covering on-field results alongside the off-field governance, financing and political pressures that shape who gets to play, where and on what terms.`,
  },
};

export const getCategoryIntro = (slug, lang) => {
  const block = CATEGORY_INTROS[slug];
  if (!block) return "";
  return block[lang] || block.en || "";
};
