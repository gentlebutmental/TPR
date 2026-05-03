'use client'

import { useState } from "react";
import Link from "next/link";
import {
  articles,
  facebookPosts,
  categories,
  site,
} from "@/lib/siteData";
import {
  LayoutDashboard,
  FileText,
  Star,
  Home as HomeIcon,
  Facebook,
  Megaphone,
  PenSquare,
  Eye,
  ThumbsUp,
  Share2,
  Users,
  ArrowLeft,
} from "lucide-react";

export default function AdminPage() {
  const [tab, setTab] = useState("dashboard");
  const [featuredSlug, setFeaturedSlug] = useState(
    articles.find((a) => a.featured)?.slug || articles[0].slug
  );
  const [breakingOn, setBreakingOn] = useState(true);
  const [breakingText, setBreakingText] = useState(
    articles.find((a) => a.featured)?.title || ""
  );

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "articles", label: "Articles", icon: FileText },
    { id: "featured", label: "Featured Selector", icon: Star },
    { id: "homepage", label: "Homepage Curation", icon: HomeIcon },
    { id: "facebook", label: "Facebook Performance", icon: Facebook },
    { id: "breaking", label: "Breaking Banner", icon: Megaphone },
    { id: "draft", label: "New Draft", icon: PenSquare },
  ];

  return (
    <div className="min-h-screen bg-navy text-zinc-100">
      {/* Admin top bar */}
      <div className="border-b border-gold-soft bg-navy-deep">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">
          <div className="flex items-center gap-3 md:gap-4">
            <Link href="/" className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs">
              <ArrowLeft className="h-3 w-3" /> Back
            </Link>
            <span className="h-5 w-px bg-gold-soft" />
            <h1 className="font-serif text-base font-bold text-[#F3F4F6] md:text-xl">
              Admin Mockup
            </h1>
          </div>
          <div className="flex items-center text-xs">
            <span className="border border-gold-soft bg-[#BF9B30]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold md:text-[10px]">
              Visual Prototype — No Data Saved
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1500px] flex-col gap-6 px-4 py-6 md:flex-row md:px-6 md:py-8">
        {/* Sidebar */}
        <aside className="w-full flex-shrink-0 md:w-64">
          {/* Mobile: horizontal scroll tabs / Desktop: vertical */}
          <nav className="flex gap-2 overflow-x-auto pb-2 md:flex-col md:gap-1 md:space-y-1 md:overflow-visible md:pb-0">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative flex flex-shrink-0 items-center gap-2 whitespace-nowrap border border-gold-soft px-4 py-3 text-left text-xs font-medium transition-colors md:w-full md:text-sm ${
                    active
                      ? "bg-navy-card text-gold"
                      : "bg-navy-card/40 text-secondary hover:text-gold"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {t.label}
                  {active && <span className="absolute inset-y-0 left-0 w-[3px] bg-gold" />}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main panel */}
        <main className="min-w-0 flex-1">
          {tab === "dashboard" && <Dashboard />}
          {tab === "articles" && <ArticlesManager />}
          {tab === "featured" && (
            <FeaturedSelector value={featuredSlug} onChange={setFeaturedSlug} />
          )}
          {tab === "homepage" && <HomepageCuration />}
          {tab === "facebook" && <FacebookPerformance />}
          {tab === "breaking" && (
            <BreakingBanner
              on={breakingOn}
              setOn={setBreakingOn}
              text={breakingText}
              setText={setBreakingText}
            />
          )}
          {tab === "draft" && <DraftForm />}
        </main>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, icon: Icon }) {
  return (
    <div className="bg-navy-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#BF9B30]">
          {label}
        </span>
        {Icon && <Icon className="h-4 w-4 text-[#BF9B30]" />}
      </div>
      <div className="mt-3 font-serif text-3xl font-bold text-zinc-50">{value}</div>
      {sub && <div className="mt-1 text-xs text-zinc-400">{sub}</div>}
    </div>
  );
}

function Dashboard() {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-zinc-50">Dashboard</h2>
      <p className="mt-1 text-sm text-zinc-400">Snapshot of the publication this week.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Stat label="Total Articles" value={articles.length} sub="+3 this week" icon={FileText} />
        <Stat label="Page Views" value="482K" sub="+12% vs last week" icon={Eye} />
        <Stat label="Facebook Followers" value="2.1M" sub="+18K this week" icon={Users} />
        <Stat label="FB Engagement" value="94K" sub="likes · comments · shares" icon={ThumbsUp} />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="bg-navy-card p-6">
          <h3 className="font-serif text-xl font-bold text-zinc-50">Top performing articles</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {articles.slice(0, 5).map((a, i) => (
              <li key={a.slug} className="flex items-center justify-between gap-3 border-b border-[rgba(191,155,48,0.22)] pb-2 last:border-0">
                <span className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold text-[#BF9B30]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="line-clamp-2 text-zinc-100">{a.title}</span>
                </span>
                <span className="flex-shrink-0 text-xs text-zinc-400">{(120 - i * 13)}K views</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-navy-card p-6">
          <h3 className="font-serif text-xl font-bold text-zinc-50">Recent Facebook activity</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {facebookPosts.slice(0, 5).map((p) => (
              <li key={p.id} className="flex items-center gap-3 border-b border-[rgba(191,155,48,0.22)] pb-2 last:border-0">
                <Facebook className="h-4 w-4 flex-shrink-0 text-[#1877F2]" fill="currentColor" strokeWidth={0} />
                <span className="line-clamp-1 flex-1 text-zinc-100">{p.title}</span>
                <span className="flex flex-shrink-0 items-center gap-1 text-xs text-zinc-400">
                  <Share2 className="h-3 w-3" /> {(p.shares / 1000).toFixed(1)}K
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ArticlesManager() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-3xl font-bold text-zinc-50">Article Manager</h2>
          <p className="mt-1 text-sm text-zinc-400">All published articles in your archive.</p>
        </div>
        <button className="bg-[#BF9B30] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0B1120] hover:bg-[#a08428]">
          + New Article
        </button>
      </div>

      <div className="mt-6 overflow-x-auto bg-navy-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-[rgba(191,155,48,0.22)] text-left text-[10px] uppercase tracking-[0.2em] text-[#BF9B30]">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.slug} className="border-b border-[rgba(191,155,48,0.22)]/50 last:border-0 hover:bg-[#1a2435]">
                <td className="px-4 py-3">
                  <div className="line-clamp-1 max-w-md font-medium text-zinc-100">{a.title}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="bg-[#BF9B30]/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#BF9B30]">
                    {categories.find((c) => c.slug === a.category)?.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-300">{a.author}</td>
                <td className="px-4 py-3 text-zinc-400">{a.date}</td>
                <td className="px-4 py-3">
                  <span className="text-xs text-emerald-400">● Published</span>
                </td>
                <td className="px-4 py-3 text-xs">
                  <button className="text-[#BF9B30] hover:underline">Edit</button>
                  <span className="px-2 text-zinc-600">|</span>
                  <button className="text-zinc-400 hover:text-red-400">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FeaturedSelector({ value, onChange }) {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-zinc-50">Featured Article Selector</h2>
      <p className="mt-1 text-sm text-zinc-400">Pick which article appears in the homepage hero slot.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {articles.map((a) => {
          const selected = value === a.slug;
          return (
            <button
              key={a.slug}
              onClick={() => onChange(a.slug)}
              className={`flex items-start gap-4 p-4 text-left transition-colors ${
                selected
                  ? "bg-[#BF9B30]/15 ring-2 ring-[#BF9B30]"
                  : "bg-navy-card hover:bg-[#1a2435]"
              }`}
            >
              <img src={a.image} alt={a.title} className="h-16 w-24 flex-shrink-0 object-cover" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#BF9B30]">
                  {categories.find((c) => c.slug === a.category)?.name}
                </div>
                <div className="mt-1 line-clamp-2 font-serif text-base font-semibold text-zinc-50">
                  {a.title}
                </div>
                <div className="mt-1 text-[11px] text-zinc-400">{a.date}</div>
              </div>
              {selected && (
                <Star className="h-5 w-5 flex-shrink-0 text-[#BF9B30]" fill="currentColor" strokeWidth={0} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HomepageCuration() {
  const slots = [
    { id: "hero", label: "Hero Slot", role: "Lead featured article" },
    { id: "sec-1", label: "Secondary 1", role: "Top of grid" },
    { id: "sec-2", label: "Secondary 2", role: "Bottom of grid" },
    { id: "latest", label: "Latest Section", role: "Auto from latest 6" },
    { id: "fb", label: "Latest from Facebook", role: "Auto from FB feed" },
    { id: "shared", label: "Most Shared on FB", role: "Auto by share count" },
  ];
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-zinc-50">Homepage Curation</h2>
      <p className="mt-1 text-sm text-zinc-400">Drag-and-drop layout panel (mockup).</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {slots.map((s) => (
          <div key={s.id} className="flex items-center justify-between bg-navy-card p-5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#BF9B30]">
                {s.label}
              </div>
              <div className="mt-1 font-serif text-lg font-semibold text-zinc-50">{s.role}</div>
            </div>
            <button className="bg-navy-deep px-3 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-100 hover:bg-[#050912]">
              Configure
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function FacebookPerformance() {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-zinc-50">Facebook Performance</h2>
      <p className="mt-1 text-sm text-zinc-400">Mock metrics from your Facebook page this week.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Stat label="Reach" value="3.4M" sub="+8.1% vs last week" />
        <Stat label="Impressions" value="7.9M" sub="+12% vs last week" />
        <Stat label="Engagement Rate" value="6.2%" sub="industry avg 2.1%" />
        <Stat label="New Followers" value="+18,420" sub="this week" />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {facebookPosts.map((p) => (
          <div key={p.id} className="bg-navy-card p-5">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#1877F2]">
              <Facebook className="h-3 w-3" fill="currentColor" strokeWidth={0} /> {p.type}
            </div>
            <p className="mt-2 line-clamp-2 font-serif text-base font-semibold text-zinc-50">{p.title}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-zinc-300">
              <div><span className="text-[#BF9B30]">{(p.likes/1000).toFixed(1)}K</span> likes</div>
              <div><span className="text-[#BF9B30]">{(p.comments/1000).toFixed(1)}K</span> comments</div>
              <div><span className="text-[#BF9B30]">{(p.shares/1000).toFixed(1)}K</span> shares</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BreakingBanner({ on, setOn, text, setText }) {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-zinc-50">Breaking News Banner</h2>
      <p className="mt-1 text-sm text-zinc-400">Toggle and edit the red banner that appears at the top of the homepage.</p>

      <div className="mt-6 bg-navy-card p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-zinc-100">Banner active</span>
          <button
            onClick={() => setOn(!on)}
            className={`relative h-7 w-14 rounded-full transition-colors ${on ? "bg-[#BF9B30]" : "bg-navy-deep"}`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all ${on ? "left-7" : "left-0.5"}`}
            />
          </button>
        </div>

        <label className="mt-6 block text-xs font-bold uppercase tracking-[0.2em] text-[#BF9B30]">
          Banner text
        </label>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mt-1 w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]"
        />

        <div className="mt-6">
          <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#BF9B30]">Live preview</div>
          {on ? (
            <div className="mt-2 flex items-center gap-3 bg-navy-deep px-4 py-3 text-sm">
              <span className="bg-red-700 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                Breaking
              </span>
              <span className="truncate text-zinc-100">{text}</span>
            </div>
          ) : (
            <div className="mt-2 bg-navy-deep px-4 py-3 text-sm italic text-zinc-500">
              Banner is hidden.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DraftForm() {
  return (
    <div>
      <h2 className="font-serif text-3xl font-bold text-zinc-50">New Article Draft</h2>
      <p className="mt-1 text-sm text-zinc-400">Draft form mockup — nothing is saved yet.</p>

      <form className="mt-6 space-y-5 bg-navy-card p-6">
        <Field label="Title">
          <input type="text" placeholder="e.g. The Coalition That Wouldn't Hold" className="w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
        </Field>
        <Field label="Slug">
          <input type="text" placeholder="e.g. the-coalition-that-wouldnt-hold" className="w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Category">
            <select className="w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]">
              {categories.map((c) => (
                <option key={c.slug} value={c.slug} className="bg-navy-deep">
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Author">
            <input type="text" placeholder="Ramesh K. Bista" className="w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
          </Field>
        </div>
        <Field label="Excerpt">
          <textarea rows={3} placeholder="One- to two-sentence summary that appears on the cards and meta tags." className="w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
        </Field>
        <Field label="Body">
          <textarea rows={10} placeholder="Write your article here..." className="w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
        </Field>
        <Field label="Cover image URL">
          <input type="text" placeholder="/images/your-cover.jpg" className="w-full bg-navy-deep px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#BF9B30]" />
        </Field>
        <div className="flex items-center gap-3">
          <button type="button" className="bg-[#BF9B30] px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#0B1120] hover:bg-[#a08428]">
            Publish
          </button>
          <button type="button" className="bg-navy-deep px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-zinc-100">
            Save Draft
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold uppercase tracking-[0.2em] text-[#BF9B30]">
        {label}
      </label>
      {children}
    </div>
  );
}
