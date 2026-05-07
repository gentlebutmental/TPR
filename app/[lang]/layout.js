import { notFound } from "next/navigation";
import { isValidLang, LANGUAGES } from "@/lib/siteConfig";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import LangSync from "@/components/site/LangSync";

export function generateStaticParams() {
  return LANGUAGES.map((l) => ({ lang: l.code }));
}

export default function LangLayout({ children, params }) {
  const { lang } = params;
  if (!isValidLang(lang)) notFound();

  return (
    <div lang={lang} className="min-h-screen bg-navy">
      {/* Syncs <html lang> on the client for bilingual accessibility.
          Initial server HTML still uses the root default; hreflang
          handles SEO. */}
      <LangSync lang={lang} />
      <Header lang={lang} />
      <main>{children}</main>
      <Footer lang={lang} />
    </div>
  );
}
