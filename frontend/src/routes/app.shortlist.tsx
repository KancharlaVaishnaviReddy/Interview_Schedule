import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { candidates, jobs } from "@/lib/mock-data";
import { Sparkles, Filter, TrendingUp, Users, Star, Phone, Search } from "lucide-react";

export const Route = createFileRoute("/app/shortlist")({
  component: ShortlistPage,
});

type ShortItem = {
  id: string;
  name: string;
  title: string;
  jobId: string;
  match: number;
  voiceScore: number;
  strengths: string[];
  gaps: string[];
  callDuration: string;
  callDate: string;
  tier: "Top" | "Strong" | "Consider";
};

const strengthsPool = [
  "Deep React expertise",
  "Strong systems thinking",
  "Clear communication",
  "UI performance",
  "Testing rigor",
  "End-to-end ownership",
  "Cross-functional collab",
  "Mentorship track record",
  "Product intuition",
  "Scalable architecture",
];
const gapsPool = [
  "Limited backend exposure",
  "New to TypeScript",
  "Motion design",
  "Notice period 60+ days",
  "Limited scale exposure",
  "Junior in leadership",
];

const shortlist: ShortItem[] = candidates
  .filter((c) => ["Screened", "Shortlisted", "Scheduled"].includes(c.status))
  .slice(0, 9)
  .map((c, i) => {
    const match = Math.min(98, 78 + ((i * 7) % 22));
    const tier: ShortItem["tier"] = match >= 90 ? "Top" : match >= 84 ? "Strong" : "Consider";
    return {
      id: c.id,
      name: c.name,
      title: c.title,
      jobId: c.jobId,
      match,
      voiceScore: 72 + ((i * 11) % 26),
      strengths: [strengthsPool[i % strengthsPool.length], strengthsPool[(i + 3) % strengthsPool.length]],
      gaps: [gapsPool[i % gapsPool.length]],
      callDuration: ["6m 24s", "8m 12s", "9m 03s", "7m 48s"][i % 4],
      callDate: ["2h ago", "4h ago", "Yesterday", "2d ago"][i % 4],
      tier,
    };
  })
  .sort((a, b) => b.match - a.match);

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2);
}

function tierStyle(t: ShortItem["tier"]) {
  if (t === "Top") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (t === "Strong") return "bg-primary/10 text-primary border-primary/20";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function ShortlistPage() {
  const [jobFilter, setJobFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState<"All" | ShortItem["tier"]>("All");
  const [q, setQ] = useState("");

  const filtered = useMemo(
    () =>
      shortlist.filter(
        (c) =>
          (jobFilter === "all" || c.jobId === jobFilter) &&
          (tierFilter === "All" || c.tier === tierFilter) &&
          (q === "" || c.name.toLowerCase().includes(q.toLowerCase())),
      ),
    [jobFilter, tierFilter, q],
  );

  const stats = {
    total: shortlist.length,
    top: shortlist.filter((s) => s.tier === "Top").length,
    avgMatch: Math.round(shortlist.reduce((a, c) => a + c.match, 0) / shortlist.length),
    avgVoice: Math.round(shortlist.reduce((a, c) => a + c.voiceScore, 0) / shortlist.length),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Auto-selected after AI voice screening</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">AI Shortlist</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Top candidates the agent recommends after the voice screening round. Reviewable anytime.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-border bg-white px-3.5 py-2 text-sm font-medium hover:bg-accent">
            Export shortlist
          </button>
          <button className="rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90">
            Share with hiring team
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={Users} label="Shortlisted" value={stats.total.toString()} sub="From 184 applicants" />
        <Kpi icon={Star} label="Top tier (90+)" value={stats.top.toString()} sub="Highest match" />
        <Kpi icon={TrendingUp} label="Avg. match" value={`${stats.avgMatch}%`} sub="JD alignment" />
        <Kpi icon={Phone} label="Avg. voice score" value={`${stats.avgVoice}%`} sub="Screening calls" />
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
          <Filter className="h-3.5 w-3.5" />
          Filter
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", "Top", "Strong", "Consider"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTierFilter(t)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition ${
                tierFilter === t
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search candidates"
              className="rounded-lg border border-border bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="rounded-lg border border-border bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring/40"
          >
            <option value="all">All jobs</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((c) => {
          const job = jobs.find((j) => j.id === c.jobId);
          return (
            <article
              key={c.id}
              className="glass rounded-2xl p-5 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-0.5 transition-all"
            >
              <header className="flex items-start gap-3">
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/15 to-primary/5 text-primary border border-primary/10 grid place-items-center font-semibold text-sm shrink-0">
                  {initials(c.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold leading-tight truncate">{c.name}</h3>
                  <p className="text-xs text-muted-foreground truncate">{c.title}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-2xl font-bold leading-none tabular-nums bg-gradient-to-br from-primary to-primary-glow bg-clip-text text-transparent">
                    {c.match}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">Match</div>
                </div>
              </header>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${tierStyle(c.tier)}`}>
                  {c.tier}
                </span>
                {job && (
                  <span className="text-[10px] font-medium uppercase tracking-wide px-2 py-0.5 rounded-full bg-accent text-muted-foreground">
                    {job.title}
                  </span>
                )}
              </div>

              {/* Match bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                  <span>JD Match</span>
                  <span className="tabular-nums">{c.match}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-accent overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-primary-glow"
                    style={{ width: `${c.match}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-2 mb-1">
                  <span>Voice screening</span>
                  <span className="tabular-nums">{c.voiceScore}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-accent overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${c.voiceScore}%` }}
                  />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-semibold mb-1">
                  Strengths
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {c.strengths.join(" · ")}
                </p>
              </div>

              <div className="mt-3">
                <div className="text-[10px] uppercase tracking-wider text-amber-700 font-semibold mb-1">
                  Gaps
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed">{c.gaps.join(" · ")}</p>
              </div>

              <footer className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  Call · {c.callDuration}
                </span>
                <span>{c.callDate}</span>
              </footer>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full glass rounded-2xl p-12 text-center text-sm text-muted-foreground">
            No candidates match these filters.
          </div>
        )}
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{sub}</span>
      </div>
      <div className="mt-4 text-2xl font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}
