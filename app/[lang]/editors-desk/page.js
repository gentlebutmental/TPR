import Link from "next/link";
import { site } from "@/lib/siteConfig";
import { getLocalizedMetadata, langPath } from "@/lib/seo";
import { Facebook, Mail, Phone, ArrowRight, Quote } from "lucide-react";

export async function generateMetadata({ params }) {
  const lang = params.lang;
  return getLocalizedMetadata({
    lang,
    pageTitle:
      lang === "ne"
        ? "सम्पादकीय डेस्क — द पोलिटिकल रिभ्यू"
        : "Editor's Desk — The Political Review",
    pageDescription:
      lang === "ne"
        ? "द पोलिटिकल रिभ्यूको सम्पादकीय आवाज, कभरेज प्राथमिकता र फेसबुक समुदायको परिचय — स्वतन्त्र, गहिरो र पाठक-केन्द्रित नेपाली राजनीतिक पत्रकारिता।"
        : "The editorial voice, coverage priorities and Facebook community behind The Political Review — independent, in-depth, reader-driven Nepali political journalism.",
    subPath: "editors-desk",
  });
}

const COPY = {
  ne: {
    eyebrow: "सम्पादकीय डेस्क",
    title: `${site.founder}को डेस्कबाट`,
    role: "प्रधान सम्पादक · संस्थापक",
    leadQuote:
      "स्वतन्त्र पत्रकारिताको अर्थ हो — कुनै दलको प्रवक्ता नबनी, तर हरेक सरकारलाई जवाफदेही बनाउने आँट राख्ने। द पोलिटिकल रिभ्यू त्यही प्रयासमा छ।",
    missionHeading: "सम्पादकीय अभिप्राय",
    missionParas: [
      "द पोलिटिकल रिभ्यू एउटै प्रश्नबाट जन्मियो — जब नेपाली राजनीतिक पाठकले हरेक दिन फेसबुकमा घण्टौं बिताउँछन्, तिनलाई सतही टिप्पणीभन्दा गहिरो विश्लेषण किन उपलब्ध छैन?",
      "हाम्रो उत्तर सरल छ: एउटा सम्पादकीय आवाज जो सिंहदरबारको गलियारादेखि गाउँपालिकाको बैठकसम्म पुग्छ, जो प्रतिवेदनलाई पढ्छ — हेडलाइनलाई होइन।",
    ],
    coverageHeading: "कभरेज क्षेत्र",
    coverageList: [
      "संघीय राजनीति, संसदीय प्रक्रिया र दलीय गठबन्धन",
      "अर्थतन्त्र, बजेट विश्लेषण र वित्तीय नीति",
      "नेपालको परराष्ट्र सम्बन्ध — विशेषगरी भारत र चीन",
      "लामो विश्लेषण, सम्पादकीय टिप्पणी र विशेष रिपोर्टहरू",
      "पाठक-संचालित खोजपत्रकारिता र समुदायिक प्रश्नोत्तर",
    ],
    fbHeading: "फेसबुक समुदाय",
    fbBody:
      "दैनिक रिपोर्टिङ हाम्रो फेसबुक पेजबाट सुरु हुन्छ, जहाँ बीस लाखभन्दा बढी नेपाली राजनीतिक पाठक भेला हुनुहुन्छ। साप्ताहिक लाइभ बहस, द्रुत व्याख्यान र पाठकका प्रश्नहरूको प्रत्यक्ष जवाफ — सबै त्यहीँ हुन्छ। यो वेबसाइट त्यही समुदायको सार्वजनिक अभिलेख हो।",
    whyHeading: "द पोलिटिकल रिभ्यू किन छ",
    whyBody:
      "नेपाली राजनीतिक पत्रकारिता या त गम्भीर तर पहुँचबाहिर भयो, या त लोकप्रिय तर सतही। हामी दुवैको बीचमा उभिने प्रयास गर्छौं — गम्भीरतालाई सरल बनाएर, र सरलतालाई जिम्मेवार बनाएर। हामी सबै कुरा कभर गर्दैनौं, तर जे कभर गर्छौं — त्यो लामो समयसम्म टिक्ने गरी गर्छौं।",
    ctaFollow: "फेसबुकमा फलो गर्नुहोस्",
    ctaContact: "डेस्कलाई लेख्नुहोस्",
    standardsHeading: "सम्पादकीय मापदण्ड",
    standardsBody:
      "हामी पैसा लिएर लेख प्रकाशन गर्दैनौं। स्रोतको नाम सम्भव भएसम्म खुलस्त राख्छौं। गल्ती भएमा त्यही पृष्ठमा, सार्वजनिक रूपमा सच्याउँछौं।",
    backToHome: "गृहपृष्ठमा फर्कनुहोस्",
  },
  en: {
    eyebrow: "Editor's Desk",
    title: `From the desk of ${site.founder}`,
    role: "Editor-in-chief · Founder",
    leadQuote:
      "Independent journalism does not mean refusing to pick a side. It means refusing to be anyone's spokesperson — and being willing to hold every government to account. That is the work of The Political Review.",
    missionHeading: "Editorial mission",
    missionParas: [
      "The Political Review began with a single question. Nepali political audiences spend hours on Facebook every day. Why is the work they encounter there mostly hot takes, and rarely the deeper journalism they say they want?",
      "Our answer is simple: an editorial voice that walks the corridors of Singha Durbar and the meeting rooms of rural municipalities; that reads the report, not just the headline; and that publishes for the long term, not the news cycle.",
    ],
    coverageHeading: "What we cover",
    coverageList: [
      "Federal politics, parliamentary process and party coalitions",
      "Economy, federal budget and fiscal policy",
      "Nepal's foreign relations — especially India and China",
      "Long-form analysis, editorial commentary and special reports",
      "Reader-driven investigations and community Q&A",
    ],
    fbHeading: "The Facebook community",
    fbBody:
      "Our daily reporting starts on a Facebook page that brings together more than two million Nepali political readers. Weekly live debates, rapid explainers and direct answers to reader questions all happen there. This website is the durable public record of that community's work.",
    whyHeading: "Why The Political Review exists",
    whyBody:
      "For too long Nepali political journalism has been either serious but inaccessible, or popular but shallow. We try to stand in the space between — to make seriousness accessible, and to make accessibility responsible. We do not cover everything. What we do cover, we try to publish so it lasts.",
    ctaFollow: "Follow on Facebook",
    ctaContact: "Write to the desk",
    standardsHeading: "Editorial standards",
    standardsBody:
      "We do not run pay-to-publish stories. We name sources wherever it is safe to do so. When we make a mistake, we correct it on the same page, in public.",
    backToHome: "Back to home",
  },
};

export default function EditorsDeskPage({ params }) {
  const { lang } = params;
  const c = COPY[lang];

  return (
    <article className="mx-auto max-w-5xl px-4 py-12">
      {/* Eyebrow + title */}
      <div className="max-w-3xl">
        <div className="eyebrow mb-3">{c.eyebrow}</div>
        <h1 className="font-serif text-3xl font-bold leading-[1.15] text-[#F3F4F6] md:text-5xl">
          {c.title}
        </h1>
      </div>

      {/* Editor profile + lead quote */}
      <section className="mt-10 grid gap-8 md:grid-cols-[260px_1fr] md:items-start">
        <div className="border border-gold-soft bg-navy-card">
          <div className="aspect-[3/4] w-full overflow-hidden bg-navy-deep">
            <img src={site.founderImage} alt={site.founder} className="h-full w-full object-cover" />
          </div>
          <div className="p-4">
            <h2 className="font-serif text-xl font-bold text-[#F3F4F6]">{site.founder}</h2>
            <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-gold">{c.role}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-secondary">
              <a href={site.facebookUrl} className="flex items-center gap-1.5 border border-gold-soft px-2 py-1 hover:border-gold hover:text-gold">
                <Facebook className="h-3 w-3" fill="currentColor" strokeWidth={0} /> Facebook
              </a>
              <a href={`mailto:${site.email}`} className="flex items-center gap-1.5 border border-gold-soft px-2 py-1 hover:border-gold hover:text-gold">
                <Mail className="h-3 w-3" /> Email
              </a>
            </div>
          </div>
        </div>

        <blockquote className="relative border-l-2 border-gold pl-6">
          <Quote className="absolute -left-3 -top-2 h-6 w-6 text-gold" />
          <p className="font-serif text-xl leading-[1.5] text-[#F3F4F6] md:text-2xl">
            {c.leadQuote}
          </p>
          <footer className="mt-4 text-xs uppercase tracking-[0.22em] text-muted-km">
            — {site.founder}
          </footer>
        </blockquote>
      </section>

      {/* Mission */}
      <section className="mt-14">
        <h2 className="font-serif text-2xl font-bold text-[#F3F4F6] md:text-3xl">{c.missionHeading}</h2>
        <div className="mt-4 space-y-5 text-base leading-relaxed text-[#F3F4F6] md:text-lg">
          {c.missionParas.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </section>

      {/* Coverage focus */}
      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div className="border border-gold-soft bg-navy-card p-6">
          <h2 className="font-serif text-2xl font-bold text-[#F3F4F6]">{c.coverageHeading}</h2>
          <ul className="mt-4 space-y-3">
            {c.coverageList.map((item, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-secondary md:text-base">
                <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-gold" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-gold-soft bg-navy-card p-6">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#1877F2]">
            <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
            {lang === "ne" ? "फेसबुक-प्रथम" : "Facebook-first"}
          </div>
          <h2 className="mt-2 font-serif text-2xl font-bold text-[#F3F4F6]">{c.fbHeading}</h2>
          <p className="mt-4 text-sm leading-relaxed text-secondary md:text-base">{c.fbBody}</p>
          <a href={site.facebookUrl} className="btn-ghost-gold mt-6 inline-flex items-center gap-2 px-4 py-2.5 text-xs">
            <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} /> {c.ctaFollow}
          </a>
        </div>
      </section>

      {/* Why we exist */}
      <section className="mt-12 border-y border-gold-soft py-10">
        <h2 className="font-serif text-2xl font-bold text-[#F3F4F6] md:text-3xl">{c.whyHeading}</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#F3F4F6] md:text-lg">{c.whyBody}</p>
      </section>

      {/* Standards */}
      <section className="mt-12">
        <div className="eyebrow mb-2">{c.standardsHeading}</div>
        <p className="max-w-3xl text-sm leading-relaxed text-secondary md:text-base">{c.standardsBody}</p>
      </section>

      {/* CTA row */}
      <section className="mt-14 flex flex-col items-start gap-3 border border-gold-soft bg-navy-card p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div>
          <div className="eyebrow mb-1">{lang === "ne" ? "सम्पर्क" : "Get in touch"}</div>
          <p className="text-sm text-secondary">
            <Phone className="mr-1.5 inline h-3.5 w-3.5 text-gold" /> {site.phone}
            <span className="mx-3 text-[rgba(191,155,48,0.4)]">|</span>
            <Mail className="mr-1.5 inline h-3.5 w-3.5 text-gold" /> {site.email}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={site.facebookUrl} className="btn-gold flex items-center gap-2 px-5 py-3 text-xs">
            <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} /> {c.ctaFollow}
          </a>
          <Link href={langPath(lang, "contact")} className="btn-ghost-gold flex items-center gap-2 px-5 py-3 text-xs">
            {c.ctaContact} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <div className="mt-10">
        <Link href={langPath(lang, "")} className="text-xs uppercase tracking-[0.22em] text-secondary hover:text-gold">
          ← {c.backToHome}
        </Link>
      </div>
    </article>
  );
}
