// =============================================================
// LOGO — official TPR News brand mark.
//
// The brand mark is the SVG image only; there is NO wordmark
// underneath. The "The Political Review" wordmark continues to
// live alongside the mark in headers/footers as a separate
// element.
//
// Centralised so we never hardcode the asset path. Source-of-truth
// lives in `lib/siteConfig.js → site.logo`.
//
// Variants — sized so the mark feels prominent without ever
// dominating the page or causing layout shift:
//   - header        : desktop publication header (large)
//   - headerMobile  : mobile top bar
//   - footer        : footer brand block
//   - admin         : admin gate / admin dashboard top bar
//   - compact       : tight spaces (e.g. inline pickers)
//
// All variants:
//   - explicit width/height attributes → no layout shift
//   - localized alt text (`TPR News logo` / `TPR News लोगो`)
//   - the SVG is now transparent so it blends into the
//     Kathmandu Midnight `bg-navy` page colour.
// =============================================================

import Link from "next/link";
import { site } from "@/lib/siteConfig";

const VARIANTS = {
  header: { mark: 88 },
  headerMobile: { mark: 48 },
  footer: { mark: 80 },
  admin: { mark: 48 },
  compact: { mark: 36 },
  iconOnly: { mark: 40 },
};

export default function Logo({
  variant = "header",
  lang = "ne",
  href,
  className = "",
  alt,
  priority = false,
}) {
  const v = VARIANTS[variant] || VARIANTS.header;
  const altText =
    alt !== undefined
      ? alt
      : site.logo.altByLang[lang] || site.logo.altByLang.en;

  const inner = (
    <span className={`inline-flex items-center justify-center ${className}`}>
      <img
        src={site.logo.src}
        alt={altText}
        width={v.mark}
        height={v.mark}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="block object-contain"
        style={{ width: v.mark, height: v.mark }}
      />
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex" aria-label={altText}>
        {inner}
      </Link>
    );
  }
  return inner;
}
