'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  FileText,
  Eye,
  Users,
  ThumbsUp,
  Share2,
  Plus,
  PenSquare,
  Star,
  Megaphone,
  Settings as SettingsIcon,
  Facebook,
  CheckCircle2,
  AlertCircle,
  Circle,
} from 'lucide-react';
import {
  listAllArticles,
  getTranslation,
  hasOverlay,
  subscribeToArticles,
} from '@/lib/services/articleService';
import { CATEGORIES } from '@/lib/categories';
import { site } from '@/lib/siteConfig';
import { langPath } from '@/lib/seo';
import Logo from '@/components/site/Logo';

const STATUS_COLOR = {
  published: 'text-emerald-400',
  draft: 'text-amber-400',
  missing: 'text-muted-km',
};
const STATUS_ICON = {
  published: CheckCircle2,
  draft: AlertCircle,
  missing: Circle,
};
function LangBadge({ status }) {
  const Icon = STATUS_ICON[status] || Circle;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
        STATUS_COLOR[status] || STATUS_COLOR.missing
      }`}
    >
      <Icon className="h-3 w-3" /> {status}
    </span>
  );
}

function Stat({ label, value, sub, icon: Icon }) {
  return (
    <div className="border border-gold-soft bg-navy-card p-5">
      <div className="flex items-center justify-between">
        <span className="eyebrow">{label}</span>
        {Icon && <Icon className="h-4 w-4 text-gold" />}
      </div>
      <div className="mt-3 font-serif text-3xl font-bold text-[#F3F4F6]">{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-km">{sub}</div>}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [, setTick] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const unsub = subscribeToArticles(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  const articles = hydrated ? listAllArticles() : [];
  const neCount = articles.filter((a) => getTranslation(a, 'ne')?.publishStatus === 'published').length;
  const enCount = articles.filter((a) => getTranslation(a, 'en')?.publishStatus === 'published').length;
  const draftCount = articles.filter((a) => {
    const ne = getTranslation(a, 'ne')?.publishStatus;
    const en = getTranslation(a, 'en')?.publishStatus;
    return ne === 'draft' || en === 'draft';
  }).length;
  const recent = [...articles]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-navy text-[#F3F4F6]">
      {/* Top bar */}
      <div className="border-b border-gold-soft bg-navy-deep">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">
          <div className="flex items-center gap-3 md:gap-4">
            <Link
              href="/ne"
              className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs"
            >
              <ArrowLeft className="h-3 w-3" /> Back to site
            </Link>
            <span className="h-5 w-px bg-gold-soft" />
            <Logo variant="compact" lang="en" />
            <h1 className="font-serif text-base font-bold md:text-xl">
              Newsroom Command Center
            </h1>
          </div>
          <span className="border border-gold-soft bg-[#BF9B30]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold md:text-[10px]">
            Prototype · localStorage
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-6 md:py-8">
        {/* Welcome / quick actions */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">Dashboard</div>
            <h2 className="mt-1 font-serif text-3xl font-bold">Welcome back, {site.founder}</h2>
            <p className="mt-1 text-sm text-muted-km">
              Snapshot of {site.name} — Slice 1 working prototype with localStorage persistence.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/homepage" className="btn-ghost-gold inline-flex items-center gap-2 px-4 py-2 text-xs">
              <Star className="h-3.5 w-3.5" /> Curate homepage
            </Link>
            <Link href="/admin/breaking-news" className="btn-ghost-gold inline-flex items-center gap-2 px-4 py-2 text-xs">
              <Megaphone className="h-3.5 w-3.5" /> Breaking news
            </Link>
            <Link href="/admin/articles" className="btn-ghost-gold inline-flex items-center gap-2 px-4 py-2 text-xs">
              <FileText className="h-3.5 w-3.5" /> Manage articles
            </Link>
            <Link href="/admin/articles/new" className="btn-gold inline-flex items-center gap-2 px-4 py-2 text-xs">
              <Plus className="h-3.5 w-3.5" /> New article
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <Stat label="Total articles" value={hydrated ? articles.length : '—'} sub={`${neCount} NE · ${enCount} EN published`} icon={FileText} />
          <Stat label="Drafts in flight" value={hydrated ? draftCount : '—'} sub="awaiting publish" icon={AlertCircle} />
          <Stat label="Page views (mock)" value="482K" sub="+12% vs last week" icon={Eye} />
          <Stat label="FB engagement (mock)" value="94K" sub="likes · comments · shares" icon={ThumbsUp} />
        </div>

        {/* Recent articles + categories */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="border border-gold-soft bg-navy-card p-6 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold">Recently updated</h3>
              <Link href="/admin/articles" className="text-[11px] uppercase tracking-[0.2em] text-secondary hover:text-gold">
                View all →
              </Link>
            </div>
            {!hydrated ? (
              <p className="text-xs text-muted-km">Loading…</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {recent.map((a) => {
                  const ne = getTranslation(a, 'ne');
                  const en = getTranslation(a, 'en');
                  const cat = CATEGORIES.find((c) => c.slug === a.category);
                  return (
                    <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-soft pb-2 last:border-0">
                      <div className="min-w-0 flex-1">
                        <Link href={`/admin/articles/${a.id}/edit`} className="block">
                          <div className="line-clamp-1 text-[#F3F4F6] hover:text-gold">
                            {ne?.title || en?.title || '(untitled)'}
                          </div>
                          <div className="mt-0.5 text-[11px] text-muted-km">
                            {cat?.labels.en} · {a.author || 'Unknown author'}
                          </div>
                        </Link>
                      </div>
                      <span className="flex items-center gap-3">
                        <span className="flex items-center gap-1.5">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-km">NE</span>
                          <LangBadge status={ne?.publishStatus || 'missing'} />
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-km">EN</span>
                          <LangBadge status={en?.publishStatus || 'missing'} />
                        </span>
                        <Link href={`/admin/articles/${a.id}/edit`} className="inline-flex items-center gap-1 text-xs text-gold hover:underline">
                          <PenSquare className="h-3 w-3" /> Edit
                        </Link>
                      </span>
                    </li>
                  );
                })}
                {recent.length === 0 && (
                  <li className="text-xs text-muted-km">No articles yet — create your first one.</li>
                )}
              </ul>
            )}
          </div>

          <div className="space-y-6">
            <div className="border border-gold-soft bg-navy-card p-6">
              <h3 className="font-serif text-xl font-bold">Quick links</h3>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <Link href="/admin/homepage" className="flex items-center justify-between border border-gold-soft bg-navy-deep px-4 py-3 hover:border-gold">
                    <span className="flex items-center gap-2"><Star className="h-4 w-4 text-gold" /> Homepage curation</span>
                    <span className="text-[11px] text-muted-km">Featured · sections</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admin/articles" className="flex items-center justify-between border border-gold-soft bg-navy-deep px-4 py-3 hover:border-gold">
                    <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-gold" /> Article manager</span>
                    <span className="text-[11px] text-muted-km">Filters · status · edit</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admin/articles/new" className="flex items-center justify-between border border-gold-soft bg-navy-deep px-4 py-3 hover:border-gold">
                    <span className="flex items-center gap-2"><Plus className="h-4 w-4 text-gold" /> New article</span>
                    <span className="text-[11px] text-muted-km">Bilingual NE / EN</span>
                  </Link>
                </li>
                <li>
                  <Link href="/ne" className="flex items-center justify-between border border-gold-soft bg-navy-deep px-4 py-3 hover:border-gold">
                    <span className="flex items-center gap-2"><Eye className="h-4 w-4 text-gold" /> View public site</span>
                    <span className="text-[11px] text-muted-km">/ne (default)</span>
                  </Link>
                </li>
              </ul>
              <p className="mt-4 text-[11px] italic text-muted-km">
                Featured selector, homepage curation, breaking banner and Facebook performance dashboards will land in upcoming slices.
              </p>
            </div>

            <div className="border border-gold-soft bg-navy-card p-6">
              <h3 className="font-serif text-xl font-bold">Coming soon</h3>
              <ul className="mt-4 space-y-2 text-sm text-secondary">
                <li className="flex items-center gap-2"><Facebook className="h-4 w-4 text-gold" /> Facebook performance</li>
                <li className="flex items-center gap-2"><Users className="h-4 w-4 text-gold" /> Editorial team & roles</li>
                <li className="flex items-center gap-2"><SettingsIcon className="h-4 w-4 text-gold" /> Site settings editor</li>
                <li className="flex items-center gap-2"><Share2 className="h-4 w-4 text-gold" /> Social distribution scheduler</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
