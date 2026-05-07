'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

// =============================================================
// TagInput
//
// Chip-based tag input. Internally normalises to an array of
// trimmed strings (de-duplicated, lower-cased). Pressing Enter
// or comma commits the current draft as a chip; Backspace on
// empty input removes the most recent chip.
// =============================================================

export default function TagInput({
  tags = [],
  onChange,
  placeholder = 'Type a tag and press Enter…',
  ariaLabel = 'Tags',
  caseInsensitive = true,
}) {
  const [draft, setDraft] = useState('');

  const commit = (raw) => {
    const v = String(raw || '').trim();
    if (!v) return;
    const norm = caseInsensitive ? v.toLowerCase() : v;
    if (tags.some((t) => (caseInsensitive ? t.toLowerCase() === norm : t === norm))) {
      setDraft('');
      return;
    }
    onChange?.([...tags, v]);
    setDraft('');
  };

  const removeAt = (idx) => {
    const next = tags.slice();
    next.splice(idx, 1);
    onChange?.(next);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Backspace' && !draft && tags.length > 0) {
      removeAt(tags.length - 1);
    }
  };

  const onPaste = (e) => {
    const text = e.clipboardData?.getData('text');
    if (text && /[,\n]/.test(text)) {
      e.preventDefault();
      const parts = text.split(/[,\n]/g).map((s) => s.trim()).filter(Boolean);
      let next = tags.slice();
      for (const p of parts) {
        const norm = caseInsensitive ? p.toLowerCase() : p;
        if (!next.some((t) => (caseInsensitive ? t.toLowerCase() === norm : t === norm))) {
          next.push(p);
        }
      }
      onChange?.(next);
      setDraft('');
    }
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="focus-within:border-gold flex min-h-[44px] flex-wrap items-center gap-1.5 border border-gold-soft bg-navy-deep px-2 py-1.5"
    >
      {tags.map((t, i) => (
        <span
          key={`${t}-${i}`}
          className="inline-flex items-center gap-1 border border-gold-soft bg-gold/10 px-2 py-0.5 text-[11px] text-gold"
        >
          {t}
          <button
            type="button"
            onClick={() => removeAt(i)}
            className="flex h-3.5 w-3.5 items-center justify-center text-gold hover:text-red-400"
            aria-label={`Remove tag ${t}`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={() => commit(draft)}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="min-w-[120px] flex-1 bg-transparent px-1 py-1 text-sm text-[#F3F4F6] outline-none placeholder:text-muted-km"
      />
    </div>
  );
}
