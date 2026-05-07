'use client';

import { useState } from 'react';
import { ImageIcon, ChevronDown, ChevronUp, Upload, Check, Sparkles } from 'lucide-react';
import { MEDIA_LIBRARY } from '@/lib/mediaLibrary';

// =============================================================
// HeroImagePicker
//
// Editor-friendly hero image selector + bilingual alt-text.
//   • Visual preview of the current image
//   • Grid media library (sourced from /public/images)
//   • Disabled "Upload image" placeholder for prototype
//   • Advanced URL input behind an accordion for power users
//   • Per-language alt text
// =============================================================

export default function HeroImagePicker({
  src,
  onChange,
  altNe,
  altEn,
  onAltNeChange,
  onAltEnChange,
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const inLibrary = MEDIA_LIBRARY.some((m) => m.src === src);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        {/* Preview */}
        <div>
          <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Preview</div>
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-gold-soft bg-navy-deep">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={altNe || altEn || 'hero preview'}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-km">
                <ImageIcon className="h-8 w-8" />
              </div>
            )}
          </div>
          <div className="mt-1 truncate text-[11px] text-muted-km" title={src || ''}>
            {src || 'No image selected'}
          </div>
        </div>

        {/* Library + actions */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Choose from media library</span>
            <button
              type="button"
              disabled
              title="Upload coming in production (FastAPI + S3 / Cloudinary)"
              className="inline-flex cursor-not-allowed items-center gap-1.5 border border-gold-soft bg-navy-card px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-km opacity-60"
            >
              <Upload className="h-3 w-3" /> Upload image
              <span className="ml-1 rounded bg-gold/20 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-gold">Soon</span>
            </button>
          </div>
          <div className="max-h-[260px] overflow-y-auto border border-gold-soft bg-navy-deep p-2">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {MEDIA_LIBRARY.map((m) => {
                const selected = m.src === src;
                return (
                  <button
                    key={m.src}
                    type="button"
                    onClick={() => onChange?.(m.src)}
                    title={m.label}
                    className={`group relative aspect-[4/3] overflow-hidden border text-left transition-colors ${
                      selected
                        ? 'border-gold ring-2 ring-gold'
                        : 'border-gold-soft hover:border-gold'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.src} alt={m.label} className="h-full w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-[#0B1120]/85 px-1.5 py-1 text-[10px] text-zinc-200">
                      {m.label}
                    </span>
                    {selected && (
                      <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center bg-gold text-[#0B1120]">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-1 text-[11px] text-muted-km">
            <Sparkles className="mr-1 inline h-3 w-3 text-gold" /> Production media library will be backed by S3/CloudFront via the FastAPI backend.
          </p>
        </div>
      </div>

      {/* Per-language alt text */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
            नेपाली अल्ट टेक्स्ट · NE alt text
          </label>
          <input
            type="text"
            value={altNe || ''}
            lang="ne"
            onChange={(e) => onAltNeChange?.(e.target.value)}
            placeholder="चित्रको छोटो विवरण — स्क्रिन रिडरका लाgi"
            className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
          />
          <p className="mt-1 text-[11px] text-muted-km">Required when the Nepali version is published.</p>
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
            English alt text
          </label>
          <input
            type="text"
            value={altEn || ''}
            onChange={(e) => onAltEnChange?.(e.target.value)}
            placeholder="Short description of the image — used for screen readers"
            className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
          />
          <p className="mt-1 text-[11px] text-muted-km">Required when the English version is published.</p>
        </div>
      </div>

      {/* Advanced: manual URL */}
      <div className="border-t border-gold-soft pt-3">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold"
        >
          {advancedOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          Advanced: use image URL
        </button>
        {advancedOpen && (
          <div className="mt-3 space-y-1">
            <input
              type="text"
              value={src || ''}
              onChange={(e) => onChange?.(e.target.value)}
              placeholder="/images/your-file.jpg or https://…"
              className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
            />
            <p className="text-[11px] text-muted-km">
              {inLibrary
                ? 'This URL matches an item in the media library above.'
                : 'Custom URL — store under /public/images for the prototype, or paste a CDN URL.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
