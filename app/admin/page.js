'use client'

import { useState } from "react";
import Link from "next/link";
import { ARTICLES, getTranslation } from "@/lib/articles";
import { CATEGORIES } from "@/lib/categories";
import { site } from "@/lib/siteConfig";
import {
  LayoutDashboard,
  FileText,
  Settings as SettingsIcon,
  Star,
  Home as HomeIcon,
  Facebook,
  Megaphone,
  PenSquare,
  Eye,
  Users,
  ThumbsUp,
  Share2,
  ArrowLeft,
  CheckCircle2,
  Circle,
  AlertCircle,
} from "lucide-react";

export default function AdminPage() {
  const [tab, setTab] = useState("dashboard");

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "articles",  label: "Articles",  icon: FileText },
    { id: "editor",    label: "Article Editor (NE/EN)", icon: PenSquare },
    { id: "featured",  label: "Featured Selector", icon: Star },
    { id: "homepage",  label: "Homepage Curation", icon: HomeIcon },
    { id: "facebook",  label: "Facebook Performance", icon: Facebook },
    { id: "breaking",  label: "Breaking Banner", icon: Megaphone },
    { id: "settings",  label: "Site Settings", icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-navy text-[#F3F4F6]">
      <div className="border-b border-gold-soft bg-navy-deep">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">
          <div className="flex items-center gap-3 md:gap-4">
            <Link href="/ne" className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs">
              <ArrowLeft className="h-3 w-3" /> Back to site
            </Link>
            <span className="h-5 w-px bg-gold-soft" />
            <h1 className="font-serif text-base font-bold text-[#F3F4F6] md:text-xl">Admin — Newsroom Command Center</h1>
          </div>
          <span className="border border-gold-soft bg-[#BF9B30]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold md:text-[10px]">
            Visual Prototype — No Data Saved
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1500px] flex-col gap-6 px-4 py-6 md:flex-row md:px-6 md:py-8">
        <aside className="w-full flex-shrink-0 md:w-64">
          <nav className="flex gap-2 overflow-x-auto pb-2 md:flex-col md:gap-1 md:space-y-1 md:overflow-visible md:pb-0">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative flex flex-shrink-0 items-center gap-2 whitespace-nowrap border border-gold-soft px-4 py-3 text-left text-xs font-medium transition-colors md:w-full md:text-sm ${
                    active ? "bg-navy-card text-gold" : "bg-navy-card/40 text-secondary hover:text-gold"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {t.label}
                  {active && <span className="absolute inset-y-0 left-0 w-[3px] bg-gold" />}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          {tab === "dashboard" && <Dashboard />}
          {tab === "articles"  && <ArticlesManager />}
          {tab === "editor"    && <BilingualEditor />}
          {tab === "featured"  && <FeaturedSelector />}
          {tab === "homepage"  && <HomepageCuration />}
          {tab === "facebook"  && <FacebookPerformance />}
          {tab === "breaking"  && <BreakingBanner />}
          {tab === "settings"  && <SiteSettings />}
        </main>
      </div>
    </div>
  );
}

/* ----- Shared bits ----- */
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

function LangBadge({ status }) {
  const map = {
    published: { Icon: CheckCircle2, cls: "text-emerald-400", label: "Published" },
    draft:     { Icon: AlertCircle,  cls: "text-amber-400",   label: "Draft" },
    missing:   { Icon: Circle,       cls: "text-muted-km",    label: "Missing" },
  };
  const { Icon, cls, label } = map[status] || map.missing;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${cls}`}>
      <Icon className="h-3 w-3" /> {label}
    </span>
  );
}

/* ----- Dashboard ----- */
function Dashboard() {
  const neCount = ARTICLES.filter((a) => getTranslation(a, "ne")?.publishStatus === "published").length;
  const enCount = ARTICLES.filter((a) => getTranslation(a, "en")?.publishStatus === "published").length;
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Dashboard</h2>
      <p className="mt-1 text-sm text-muted-km">Snapshot of the publication this week.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Stat label="Total articles"    value={ARTICLES.length} sub={`${neCount} NE · ${enCount} EN`} icon={FileText} />
        <Stat label="Page views"        value="482K" sub="+12% vs last week" icon={Eye} />
        <Stat label="Facebook followers" value="2.1M" sub="+18K this week" icon={Users} />
        <Stat label="FB engagement"      value="94K"  sub="likes · comments · shares" icon={ThumbsUp} />
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="border border-gold-soft bg-navy-card p-6">
          <h3 className="font-serif text-xl font-bold text-[#F3F4F6]">Recent articles — bilingual status</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {ARTICLES.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 border-b border-gold-soft pb-2 last:border-0">
                <span className="line-clamp-1 flex-1 text-[#F3F4F6]">
                  {getTranslation(a, "ne")?.title || getTranslation(a, "en")?.title}
                </span>
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5"><span className="text-[10px] uppercase tracking-[0.2em] text-muted-km">NE</span><LangBadge status={getTranslation(a, "ne")?.publishStatus || "missing"} /></span>
                  <span className="flex items-center gap-1.5"><span className="text-[10px] uppercase tracking-[0.2em] text-muted-km">EN</span><LangBadge status={getTranslation(a, "en")?.publishStatus || "missing"} /></span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-gold-soft bg-navy-card p-6">
          <h3 className="font-serif text-xl font-bold text-[#F3F4F6]">Facebook-first distribution (mock)</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {ARTICLES.slice(0, 4).map((a) => {
              const t = getTranslation(a, "ne") || getTranslation(a, "en");
              return (
                <li key={a.id} className="flex items-center gap-3 border-b border-gold-soft pb-2 last:border-0">
                  <Facebook className="h-4 w-4 flex-shrink-0 text-[#1877F2]" fill="currentColor" strokeWidth={0} />
                  <span className="line-clamp-1 flex-1 text-[#F3F4F6]">{t?.facebookCaption || t?.title}</span>
                  <span className="flex flex-shrink-0 items-center gap-1 text-xs text-muted-km">
                    <Share2 className="h-3 w-3" /> {(Math.random() * 10 + 1).toFixed(1)}K
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ----- Articles Manager ----- */
function ArticlesManager() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Article Manager</h2>
          <p className="mt-1 text-sm text-muted-km">Bilingual status for every article. NE and EN versions are tracked independently.</p>
        </div>
        <button className="btn-gold px-4 py-2 text-xs">+ New Article</button>
      </div>
      <div className="mt-6 overflow-x-auto border border-gold-soft bg-navy-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-gold-soft text-left text-[10px] uppercase tracking-[0.2em] text-gold">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">NE</th>
              <th className="px-4 py-3">EN</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {ARTICLES.map((a) => {
              const ne = getTranslation(a, "ne");
              const en = getTranslation(a, "en");
              const cat = CATEGORIES.find((c) => c.slug === a.category);
              return (
                <tr key={a.id} className="border-b border-gold-soft/50 last:border-0 hover:bg-navy-elev">
                  <td className="px-4 py-3"><div className="line-clamp-1 max-w-md font-medium text-[#F3F4F6]">{ne?.title || en?.title}</div></td>
                  <td className="px-4 py-3"><span className="bg-gold/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-gold">{cat?.labels.en}</span></td>
                  <td className="px-4 py-3"><LangBadge status={ne?.publishStatus || "missing"} /></td>
                  <td className="px-4 py-3"><LangBadge status={en?.publishStatus || "missing"} /></td>
                  <td className="px-4 py-3 text-secondary">{a.author}</td>
                  <td className="px-4 py-3 text-xs">
                    <button className="text-gold hover:underline">Edit</button>
                    <span className="px-2 text-muted-km">|</span>
                    <button className="text-muted-km hover:text-red-400">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ----- Bilingual Article Editor ----- */
function BilingualEditor() {
  const [activeLang, setActiveLang] = useState("ne");
  const [articleId, setArticleId] = useState(ARTICLES[0].id);
  const article = ARTICLES.find((a) => a.id === articleId);
  const t = getTranslation(article, activeLang) || {};

  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Article Editor</h2>
      <p className="mt-1 text-sm text-muted-km">Bilingual structure — Nepali and English are edited as separate translations of the same article.</p>

      {/* Article selector */}
      <div className="mt-6 flex items-center gap-3">
        <label className="eyebrow">Article</label>
        <select value={articleId} onChange={(e) => setArticleId(e.target.value)} className="focus-gold border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]">
          {ARTICLES.map((a) => {
            const ne = getTranslation(a, "ne");
            const en = getTranslation(a, "en");
            return <option key={a.id} value={a.id}>{ne?.title || en?.title}</option>;
          })}
        </select>
      </div>

      {/* Article-level fields */}
      <div className="mt-8 border border-gold-soft bg-navy-card p-6">
        <div className="eyebrow mb-4">Article-level fields (shared)</div>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Category">
            <select defaultValue={article.category} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]">
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.labels.en}</option>)}
            </select>
          </Field>
          <Field label="Author"><input type="text" defaultValue={article.author} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <Field label="Hero image path"><input type="text" defaultValue={article.heroImage} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
        </div>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          <Field label="Published at"><input type="text" defaultValue={article.publishedAt} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <Field label="Tags (comma-separated)"><input type="text" defaultValue={(article.tags || []).join(", ")} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <div className="flex items-center gap-4 pt-5 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" defaultChecked={article.isFeatured} className="accent-[#BF9B30]" /> Featured</label>
            <label className="flex items-center gap-2"><input type="checkbox" defaultChecked={article.isBreaking} className="accent-[#BF9B30]" /> Breaking</label>
          </div>
        </div>
      </div>

      {/* Language tabs */}
      <div className="mt-6 flex items-center gap-2">
        {["ne", "en"].map((l) => {
          const active = l === activeLang;
          const status = getTranslation(article, l)?.publishStatus || "missing";
          return (
            <button
              key={l}
              onClick={() => setActiveLang(l)}
              className={`flex items-center gap-2 border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${
                active ? "border-gold bg-gold/10 text-gold" : "border-gold-soft bg-navy-card text-secondary hover:text-gold"
              }`}
            >
              {l === "ne" ? "नेपाली / NE" : "English / EN"}
              <LangBadge status={status} />
            </button>
          );
        })}
      </div>

      {/* Language-specific fields */}
      <div className="mt-4 border border-gold-soft bg-navy-card p-6" lang={activeLang}>
        <div className="eyebrow mb-4">{activeLang === "ne" ? "Nepali content" : "English content"}</div>
        <div className="grid gap-5">
          <Field label="Title"><input type="text" defaultValue={t.title || ""} placeholder={activeLang === "ne" ? "शीर्षक लेख्नुहोस्..." : "Enter title..."} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <Field label="Slug"><input type="text" defaultValue={t.slug || ""} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <Field label="Excerpt"><textarea rows={3} defaultValue={t.excerpt || ""} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <Field label="Body"><textarea rows={10} defaultValue={(t.body || []).join("\n\n")} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <Field label="Image alt text"><input type="text" defaultValue={t.imageAlt || ""} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="SEO title"><input type="text" defaultValue={t.seoTitle || ""} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
            <Field label="SEO description"><input type="text" defaultValue={t.seoDescription || ""} className="focus-gold w-full bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
          </div>
          <div className="border-l-2 border-[#1877F2] bg-navy-deep p-4">
            <div className="eyebrow mb-3 flex items-center gap-2">
              <Facebook className="h-3 w-3 text-[#1877F2]" fill="currentColor" strokeWidth={0} /> Facebook distribution
            </div>
            <div className="grid gap-4">
              <Field label="Facebook caption"><textarea rows={3} defaultValue={t.facebookCaption || ""} className="focus-gold w-full bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
              <Field label="Facebook hook line"><input type="text" defaultValue={t.facebookHook || ""} className="focus-gold w-full bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
              <Field label="Hashtags (comma-separated)"><input type="text" defaultValue={(t.facebookHashtags || []).join(", ")} className="focus-gold w-full bg-[#0B1120] px-3 py-2 text-sm text-[#F3F4F6]" /></Field>
            </div>
          </div>
          <Field label="Publish status">
            <select defaultValue={t.publishStatus || "missing"} className="focus-gold bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]">
              <option value="missing">Missing</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </Field>
        </div>
        <div className="mt-6 flex items-center gap-3">
          <button type="button" className="btn-gold px-5 py-3 text-xs">Save translation</button>
          <button type="button" className="btn-ghost-gold px-5 py-3 text-xs">Preview</button>
        </div>
      </div>
    </div>
  );
}

/* ----- Rest (read-only mockups) ----- */
function FeaturedSelector() {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Featured Article Selector</h2>
      <p className="mt-1 text-sm text-muted-km">Pick which article appears in the homepage hero slot.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {ARTICLES.map((a) => {
          const ne = getTranslation(a, "ne");
          return (
            <div key={a.id} className={`flex items-start gap-4 border border-gold-soft bg-navy-card p-4 ${a.isFeatured ? "ring-2 ring-[#BF9B30]" : ""}`}>
              <img src={a.heroImage} alt="" className="h-16 w-24 flex-shrink-0 object-cover" />
              <div className="min-w-0 flex-1">
                <div className="eyebrow">{CATEGORIES.find((c) => c.slug === a.category)?.labels.en}</div>
                <div className="mt-1 line-clamp-2 font-serif text-base font-semibold text-[#F3F4F6]">{ne?.title}</div>
              </div>
              {a.isFeatured && <Star className="h-5 w-5 flex-shrink-0 text-gold" fill="currentColor" strokeWidth={0} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function HomepageCuration() {
  const slots = [
    { id: "hero", label: "Hero slot", role: "Lead featured article" },
    { id: "sec-1", label: "Secondary 1", role: "Top of grid" },
    { id: "sec-2", label: "Secondary 2", role: "Bottom of grid" },
    { id: "latest", label: "Latest section", role: "Auto from latest 6" },
  ];
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Homepage Curation</h2>
      <p className="mt-1 text-sm text-muted-km">Drag-and-drop layout panel (mockup).</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {slots.map((s) => (
          <div key={s.id} className="flex items-center justify-between border border-gold-soft bg-navy-card p-5">
            <div>
              <div className="eyebrow">{s.label}</div>
              <div className="mt-1 font-serif text-lg font-semibold text-[#F3F4F6]">{s.role}</div>
            </div>
            <button className="btn-ghost-gold px-3 py-2 text-[10px]">Configure</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function FacebookPerformance() {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Facebook Performance</h2>
      <p className="mt-1 text-sm text-muted-km">Mock metrics from your Facebook page this week.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Stat label="Reach"           value="3.4M"    sub="+8% vs last week" />
        <Stat label="Impressions"     value="7.9M"    sub="+12% vs last week" />
        <Stat label="Engagement rate" value="6.2%"    sub="industry avg 2.1%" />
        <Stat label="New followers"   value="+18,420" sub="this week" />
      </div>
      <p className="mt-4 text-xs italic text-muted-km">
        Meta API integration arrives in a later slice. Today these numbers are manual.
      </p>
    </div>
  );
}

function BreakingBanner() {
  const [on, setOn] = useState(true);
  const [text, setText] = useState("सरकारले निजामती सेवा सुधारको नयाँ समयतालिका सार्वजनिक गर्यो");
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Breaking News Banner</h2>
      <div className="mt-6 border border-gold-soft bg-navy-card p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[#F3F4F6]">Banner active</span>
          <button onClick={() => setOn(!on)} className={`relative h-7 w-14 rounded-full transition-colors ${on ? "bg-gold" : "bg-navy-deep"}`}>
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all ${on ? "left-7" : "left-0.5"}`} />
          </button>
        </div>
        <label className="mt-6 block text-xs font-bold uppercase tracking-[0.2em] text-gold">Banner text (Nepali)</label>
        <input value={text} onChange={(e) => setText(e.target.value)} className="focus-gold mt-1 w-full bg-navy-deep px-4 py-3 text-sm text-[#F3F4F6]" lang="ne" />
      </div>
    </div>
  );
}

function SiteSettings() {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-[#F3F4F6]">Site Settings</h2>
      <p className="mt-1 text-sm text-muted-km">Centralized config for languages, social, SEO defaults and Facebook.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <ReadOnly label="Site name"       value={site.name} />
        <ReadOnly label="Tagline (NE)"     value={site.taglineByLang.ne} lang="ne" />
        <ReadOnly label="Tagline (EN)"     value={site.taglineByLang.en} />
        <ReadOnly label="WhatsApp"         value={site.whatsapp} />
        <ReadOnly label="Email"            value={site.email} />
        <ReadOnly label="Facebook page"    value={site.facebookUrl} />
        <ReadOnly label="Instagram"        value={site.instagramUrl} />
        <ReadOnly label="YouTube"          value={site.youtubeUrl} />
        <ReadOnly label="Default OG image" value={site.defaultOgImage} />
        <ReadOnly label="Default SEO (NE)" value={site.defaultSeoTitleByLang.ne} lang="ne" />
        <ReadOnly label="Default SEO (EN)" value={site.defaultSeoTitleByLang.en} />
      </div>
      <p className="mt-6 text-xs italic text-muted-km">
        Edits to these values live in <span className="text-gold">/lib/siteConfig.js</span>. Real editing UI is a later slice.
      </p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold uppercase tracking-[0.2em] text-gold">{label}</label>
      {children}
    </div>
  );
}
function ReadOnly({ label, value, lang }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">{label}</div>
      <div className="mt-1 border border-gold-soft bg-navy-deep px-3 py-2 text-sm text-[#F3F4F6]" lang={lang}>{value}</div>
    </div>
  );
}
