import { notFound } from "next/navigation";
import { isValidLang, LANGUAGES } from "@/lib/siteConfig";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import LangSync from "@/components/site/LangSync";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  jsonLdString,
} from "@/lib/jsonld";

export function generateStaticParams() {
  return LANGUAGES.map((l) => ({ lang: l.code }));
}

export default function LangLayout({ children, params }) {
  const { lang } = params;
  if (!isValidLang(lang)) notFound();

  const organizationLd = buildOrganizationJsonLd();
  const websiteLd = buildWebSiteJsonLd(lang);

  return (
    <div lang={lang} className="min-h-screen bg-navy">
      {/* Skip link for keyboard / screen-reader users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded focus:border focus:border-gold focus:bg-navy-deep focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-[0.2em] focus:text-gold"
      >
        {lang === "ne" ? "मुख्य सामग्रीमा जानुहोस्" : "Skip to main content"}
      </a>

      {/* Site-wide structured data (Organization + WebSite) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(organizationLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(websiteLd) }}
      />

      {/* Syncs <html lang> on the client for bilingual accessibility.
          Initial server HTML still uses the root default; hreflang
          handles SEO. */}
      <LangSync lang={lang} />
      <Header lang={lang} />
      <main id="main-content">{children}</main>
      <Footer lang={lang} />
    </div>
  );
}
