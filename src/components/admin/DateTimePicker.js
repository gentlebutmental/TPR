'use client';

import { useEffect, useId, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';

// =============================================================
// DateTimePicker
//
// Editor-friendly publish date & time control.
//   • Splits the underlying ISO 8601 value into date / time inputs
//   • Treats the value as Nepal local time (UTC+05:45)
//   • "Publish now" snaps to current Nepal time
//   • Internally still emits an ISO 8601 string with the +05:45
//     offset so SEO / sortBy / DB code keeps working unchanged.
// =============================================================

const NEPAL_OFFSET = '+05:45';

function getNepalParts(d = new Date()) {
  // Use Intl to render the date in Asia/Kathmandu, then re-assemble.
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(d).reduce((acc, p) => {
    acc[p.type] = p.value;
    return acc;
  }, {});
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

function splitIso(iso) {
  // Prefer the literal local components when the ISO already carries
  // Nepal offset, so the editor sees the exact value they'd publish.
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(iso || '');
  if (m) return { date: m[1], time: m[2] };
  if (!iso) return getNepalParts();
  try {
    return getNepalParts(new Date(iso));
  } catch {
    return getNepalParts();
  }
}

function joinIso(date, time) {
  if (!date) return '';
  const t = time && /^\d{2}:\d{2}$/.test(time) ? time : '00:00';
  return `${date}T${t}:00${NEPAL_OFFSET}`;
}

export default function DateTimePicker({ value, onChange, disabled }) {
  const dateId = useId();
  const timeId = useId();
  const [local, setLocal] = useState(() => splitIso(value));
  const [nowLabel, setNowLabel] = useState('');

  // Keep local state in sync if parent value changes.
  useEffect(() => {
    const next = splitIso(value);
    setLocal((prev) =>
      prev.date === next.date && prev.time === next.time ? prev : next
    );
  }, [value]);

  // Update the helper "now" label every minute.
  useEffect(() => {
    const tick = () => {
      const p = getNepalParts();
      setNowLabel(`${p.date} ${p.time}`);
    };
    tick();
    const i = setInterval(tick, 60000);
    return () => clearInterval(i);
  }, []);

  const setDate = (date) => {
    const next = { ...local, date };
    setLocal(next);
    onChange?.(joinIso(next.date, next.time));
  };
  const setTime = (time) => {
    const next = { ...local, time };
    setLocal(next);
    onChange?.(joinIso(next.date, next.time));
  };
  const publishNow = () => {
    const p = getNepalParts();
    setLocal(p);
    onChange?.(joinIso(p.date, p.time));
  };

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label htmlFor={dateId} className="block">
          <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
            <Calendar className="h-3 w-3" /> Date
          </span>
          <input
            id={dateId}
            type="date"
            value={local.date}
            disabled={disabled}
            onChange={(e) => setDate(e.target.value)}
            className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
          />
        </label>
        <label htmlFor={timeId} className="block">
          <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">
            <Clock className="h-3 w-3" /> Time
          </span>
          <input
            id={timeId}
            type="time"
            value={local.time}
            disabled={disabled}
            onChange={(e) => setTime(e.target.value)}
            className="focus-gold w-full border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]"
          />
        </label>
        <div className="flex items-end">
          <button
            type="button"
            onClick={publishNow}
            disabled={disabled}
            className="btn-ghost-gold w-full whitespace-nowrap px-3 py-2 text-[11px] sm:w-auto"
            title="Set to current Nepal time"
          >
            Publish now
          </button>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-km">
        <span>
          Timezone: <span className="text-gold">Nepal Time (UTC+05:45)</span>
        </span>
        {nowLabel && (
          <span>
            Now in Nepal: <span className="text-secondary">{nowLabel}</span>
          </span>
        )}
      </div>
    </div>
  );
}
