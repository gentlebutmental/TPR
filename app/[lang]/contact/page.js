import { site } from "@/lib/siteConfig";
import { getLocalizedMetadata } from "@/lib/seo";
import { Phone, Mail, Globe, Facebook, Twitter, Youtube } from "lucide-react";

export async function generateMetadata({ params }) {
  return getLocalizedMetadata({
    lang: params.lang,
    pageTitle: params.lang === "ne" ? "सम्पर्क — द पोलिटिकल रिभ्यू" : "Contact Us — The Political Review",
    pageDescription:
      params.lang === "ne"
        ? "समाचार टिप, सुधार वा साझेदारी प्रस्ताव — हामीलाई लेख्नुहोस्।"
        : "News tips, corrections, and partnership enquiries — reach The Political Review editorial desk.",
    subPath: "contact",
  });
}

const COPY = {
  ne: {
    eyebrow: "सम्पर्क",
    title: "हामीलाई सम्पर्क गर्नुहोस्",
    blurb:
      "समाचार टिप, तथ्य-सुधार, बहसमा निमन्त्रणा वा साझेदारीका लागि — हामी प्रत्येक पत्र पढ्छौं।",
    name: "नाम",
    namePh: "तपाईंको नाम",
    email: "इमेल",
    emailPh: "you@example.com",
    subject: "विषय",
    subjectPh: "के सम्बन्धी हो?",
    message: "सन्देश",
    messagePh: "विस्तृत रूपमा लेख्नुहोस्...",
    send: "पठाउनुहोस्",
    editorial: "सम्पादकीय डेस्क",
    follow: "काम पछ्याउनुहोस्",
    followBlurb: "हाम्रो अधिकांश दैनिक रिपोर्टिङ फेसबुकमा सुरु हुन्छ।",
  },
  en: {
    eyebrow: "Get in Touch",
    title: "Contact Us",
    blurb:
      "Tips, corrections, debate invitations or partnership enquiries — we read everything.",
    name: "Name",
    namePh: "Your name",
    email: "Email",
    emailPh: "you@example.com",
    subject: "Subject",
    subjectPh: "What is this about?",
    message: "Message",
    messagePh: "Tell us more...",
    send: "Send Message",
    editorial: "Editorial Desk",
    follow: "Follow the work",
    followBlurb: "Most of our day-to-day reporting happens on Facebook first.",
  },
};

export default function ContactPage({ params }) {
  const c = COPY[params.lang];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="eyebrow mb-2">{c.eyebrow}</div>
      <h1 className="font-serif text-3xl font-bold text-[#F3F4F6] md:text-5xl">{c.title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-secondary">{c.blurb}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <form className="space-y-4 border border-gold-soft bg-navy-card p-6">
          <Field label={c.name}><input type="text" placeholder={c.namePh} className="focus-gold w-full bg-navy-deep px-4 py-3 text-sm text-[#F3F4F6] placeholder:text-muted-km focus:outline-none" /></Field>
          <Field label={c.email}><input type="email" placeholder={c.emailPh} className="focus-gold w-full bg-navy-deep px-4 py-3 text-sm text-[#F3F4F6] placeholder:text-muted-km focus:outline-none" /></Field>
          <Field label={c.subject}><input type="text" placeholder={c.subjectPh} className="focus-gold w-full bg-navy-deep px-4 py-3 text-sm text-[#F3F4F6] placeholder:text-muted-km focus:outline-none" /></Field>
          <Field label={c.message}><textarea rows={6} placeholder={c.messagePh} className="focus-gold w-full bg-navy-deep px-4 py-3 text-sm text-[#F3F4F6] placeholder:text-muted-km focus:outline-none" /></Field>
          <button type="button" className="btn-gold w-full px-5 py-3 text-xs">{c.send}</button>
        </form>

        <div className="space-y-6">
          <div className="border border-gold-soft bg-navy-card p-6">
            <h2 className="font-serif text-2xl font-bold text-[#F3F4F6]">{c.editorial}</h2>
            <ul className="mt-4 space-y-3 text-sm text-[#F3F4F6]">
              <li className="flex items-center gap-3"><Phone className="h-4 w-4 text-gold" /> {site.phone}</li>
              <li className="flex items-center gap-3"><Mail className="h-4 w-4 text-gold" /> {site.email}</li>
              <li className="flex items-center gap-3"><Globe className="h-4 w-4 text-gold" /> {site.address[params.lang]}</li>
            </ul>
          </div>
          <div className="border border-gold-soft bg-navy-card p-6">
            <h2 className="font-serif text-2xl font-bold text-[#F3F4F6]">{c.follow}</h2>
            <p className="mt-2 text-sm text-secondary">{c.followBlurb}</p>
            <div className="mt-4 flex gap-3">
              <a href={site.facebookUrl} className="flex items-center gap-2 bg-[#1877F2] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white"><Facebook className="h-4 w-4" /> Facebook</a>
              <a href={site.twitterUrl} className="flex items-center gap-2 border border-gold-soft bg-navy-deep px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F3F4F6]"><Twitter className="h-4 w-4" /> X</a>
              <a href={site.youtubeUrl} className="flex items-center gap-2 border border-gold-soft bg-navy-deep px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F3F4F6]"><Youtube className="h-4 w-4" /> YouTube</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold uppercase tracking-[0.2em] text-gold">{label}</label>
      {children}
    </div>
  );
}
