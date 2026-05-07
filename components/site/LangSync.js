'use client'
import { useEffect } from "react";

// Keeps <html lang> in sync with the current route language on the client.
// Server-rendered hreflang / alternates do the heavy SEO lifting; this is
// for accessibility (screen-readers, browser UI, Google's language-awareness).
export default function LangSync({ lang }) {
  useEffect(() => {
    if (typeof document !== "undefined" && lang) {
      document.documentElement.setAttribute("lang", lang);
    }
  }, [lang]);
  return null;
}
