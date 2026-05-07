'use client';

import { useEffect, useState } from 'react';

// =============================================================
// FormattedDate — renders dates only after client hydration so
// locale-specific number rendering (e.g., Devanagari numerals
// for `ne-NP`) doesn't cause SSR/CSR hydration mismatches.
//
// Server output: empty span (or a fallback string with stable
// digits); client takes over on mount and renders the locale
// formatted date.
// =============================================================

export default function FormattedDate({
  date,
  lang = 'ne',
  options = { year: 'numeric', month: 'long', day: 'numeric' },
  className = '',
  fallback = '',
}) {
  const [text, setText] = useState(fallback);

  useEffect(() => {
    if (!date) return;
    try {
      const d = new Date(date);
      const locale = lang === 'ne' ? 'ne-NP' : 'en-US';
      setText(d.toLocaleDateString(locale, options));
    } catch {
      setText('');
    }
  }, [date, lang, options]);

  return (
    <span className={className} suppressHydrationWarning>
      {text}
    </span>
  );
}
