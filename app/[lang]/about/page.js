import { site } from "@/lib/siteConfig";
import { getLocalizedMetadata } from "@/lib/seo";
import { Facebook, Twitter, Youtube } from "lucide-react";

export async function generateMetadata({ params }) {
  return getLocalizedMetadata({
    lang: params.lang,
    pageTitle: params.lang === "ne" ? "हाम्रो बारेमा — द पोलिटिकल रिभ्यू" : "About — The Political Review",
    pageDescription:
      params.lang === "ne"
        ? "द पोलिटिकल रिभ्यू र यसको पछाडिको पत्रकार — फेसबुक-प्रथम नेपाली राजनीतिक प्रकाशन।"
        : "About The Political Review and the journalist behind it — a Facebook-first Nepali political publication.",
    subPath: "about",
  });
}

const COPY = {
  ne: {
    eyebrow: "हाम्रो बारेमा",
    title: `${site.titleByLang.ne} बारे`,
    lead: "स्वतन्त्र नेपाली राजनीतिक पत्रकारिताको एउटा Facebook-प्रथम प्रकाशन।",
    role: "प्रधान सम्पादक / संस्थापक",
    paragraphs: [
      "द पोलिटिकल रिभ्यू एक फेसबुक पेजका रूपमा सुरु भएको थियो — एक लेखक, एक क्यामेरा, र एउटा जिद्दी विश्वास: नेपाली राजनीतिक पत्रकारिता गम्भीर र सर्वसुलभ दुवै हुन सक्छ।",
      "हाम्रो रिपोर्टिङ फेसबुकबाट सुरु हुन्छ किनभने नेपाली राजनीतिक पाठक त्यहीँ हुनुहुन्छ। तर हामीले प्रकाशित गर्ने हरेक रिपोर्ट फिडभन्दा बाहिर टिक्ने गरी तयार पारिन्छ — गहिरो स्रोतसहित, सम्पादन गरिएको र यहाँ सार्वजनिक अभिलेखका लागि अनुक्रमणित।",
    ],
    covers: "हामी के कभर गर्छौं",
    coversList: ["संघीय राजनीति र संसदीय प्रक्रिया", "अर्थतन्त्र र राष्ट्रिय बजेट", "नेपालको परराष्ट्र सम्बन्ध", "टिप्पणी र विश्लेषण", "पाठक-केन्द्रित खोजपत्रकारिता"],
  },
  en: {
    eyebrow: "The Publication",
    title: `About ${site.name}`,
    lead: "An independent Facebook-first Nepali political publication.",
    role: "Editor-in-chief / Founder",
    paragraphs: [
      `${site.name} began as a Facebook page — one writer, one camera, and a stubborn belief that Nepali political journalism could be both serious and accessible.`,
      "Our reporting starts on Facebook because that is where Nepali political audiences actually are. But every story we publish is built to last beyond the feed: deeply sourced, edited, and indexed here for the public record.",
    ],
    covers: "What we cover",
    coversList: ["Federal politics and parliamentary process", "Economy, fiscal policy and the federal budget", "Nepal's foreign relations", "Opinion and long-form analysis", "Reader-driven investigations and community Q&A"],
  },
};

export default function AboutPage({ params }) {
  const c = COPY[params.lang];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="eyebrow mb-2">{c.eyebrow}</div>
      <h1 className="font-serif text-3xl font-bold text-[#F3F4F6] md:text-5xl">{c.title}</h1>
      <p className="mt-6 font-serif text-xl leading-relaxed text-[#F3F4F6] md:text-2xl">{c.lead}</p>

      <div className="mt-12 grid gap-10 md:grid-cols-3">
        <div className="md:col-span-1">
          <div className="overflow-hidden border border-gold-soft bg-navy-card">
            <div className="aspect-square w-full overflow-hidden bg-navy-deep">
              <img src={site.founderImage} alt={site.founder} className="h-full w-full object-cover" />
            </div>
            <div className="p-4">
              <h3 className="font-serif text-2xl font-bold text-[#F3F4F6]">{site.founder}</h3>
              <p className="text-sm uppercase tracking-[0.22em] text-gold">{c.role}</p>
              <div className="mt-4 flex gap-2">
                <a href={site.facebookUrl} className="rounded-sm border border-gold-soft p-2 text-secondary hover:border-gold hover:text-gold"><Facebook className="h-4 w-4" /></a>
                <a href={site.twitterUrl} className="rounded-sm border border-gold-soft p-2 text-secondary hover:border-gold hover:text-gold"><Twitter className="h-4 w-4" /></a>
                <a href={site.youtubeUrl} className="rounded-sm border border-gold-soft p-2 text-secondary hover:border-gold hover:text-gold"><Youtube className="h-4 w-4" /></a>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 text-base leading-relaxed text-[#F3F4F6] md:col-span-2 md:text-lg">
          {c.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          <h2 className="mt-8 font-serif text-2xl font-bold text-[#F3F4F6]">{c.covers}</h2>
          <ul className="list-disc space-y-2 pl-5 text-secondary">
            {c.coversList.map((x, i) => <li key={i}>{x}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
