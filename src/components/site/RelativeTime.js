'use client';

import { useEffect, useState } from 'react';

// =============================================================
// RELATIVE TIME
//
// Renders "4 hours ago" / "४ घण्टा अघि" using the browser's
// Intl.RelativeTimeFormat — which supports Nepali (`ne-NP`) and
// returns native Devanagari output, including numerals.
//
// Hydration-safe: the initial render uses the static `fallback`
// (typically the absolute date) so it matches the server HTML.
// After mount, a 60-second interval refreshes the relative label.
// =============================================================

const LOCALE = { ne: 'ne-NP', en: 'en-US' };

// Manual Devanagari unit map — used when the runtime's
// Intl.RelativeTimeFormat lacks Nepali CLDR data (which is
// common outside full-ICU Node builds).
const NE_UNITS = {
  second: 'सेकेन्ड',
  minute: 'मिनेट',
  hour: 'घण्टा',
  day: 'दिन',
  week: 'हप्ता',
  month: 'महिना',
  year: 'वर्ष',
};
const NE_AGO = 'अघि';
const NE_JUST = 'भर्खरै';
const toDevanagariNum = (n) => {
  const digits = '०१२३४५६७८९';
  return String(n).replace(/\d/g, (d) => digits[Number(d)]);
};

const computeRelative = (dateInput, lang) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const abs = Math.abs((Date.now() - d.getTime()) / 1000);

  // Pick a (count, unit) pair.
  let count, unit;
  if (abs < 60) {
    count = Math.max(1, Math.round(abs));
    unit = 'second';
  } else if (abs < 3600) {
    count = Math.round(abs / 60);
    unit = 'minute';
  } else if (abs < 86400) {
    count = Math.round(abs / 3600);
    unit = 'hour';
  } else if (abs < 604800) {
    count = Math.round(abs / 86400);
    unit = 'day';
  } else if (abs < 2592000) {
    count = Math.round(abs / 604800);
    unit = 'week';
  } else if (abs < 31536000) {
    count = Math.round(abs / 2592000);
    unit = 'month';
  } else {
    count = Math.round(abs / 31536000);
    unit = 'year';
  }

  if (lang === 'ne') {
    if (unit === 'second' && count < 10) return NE_JUST;
    return `${toDevanagariNum(count)} ${NE_UNITS[unit]} ${NE_AGO}`;
  }

  // English / default — use the runtime formatter.
  try {
    const rtf = new Intl.RelativeTimeFormat(LOCALE.en, { numeric: 'auto' });
    return rtf.format(-count, unit);
  } catch {
    return `${count} ${unit}${count === 1 ? '' : 's'} ago`;
  }
};

export default function RelativeTime({ date, lang = 'ne', fallback }) {
  const [label, setLabel] = useState(fallback || '');

  useEffect(() => {
    if (!date) return undefined;
    const update = () => setLabel(computeRelative(date, lang));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [date, lang]);

  return <span suppressHydrationWarning>{label}</span>;
}
