import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Briefcase, Users, CheckCircle2, Calendar, Sparkles } from "lucide-react";
import { jobs, candidates, aiActivity } from "@/lib/mock-data";

export const Route = createFileRoute("/app/")({
  component: Dashboard,
});

const kpis = [
  { l: "Total Jobs", v: "24", c: "+3 this week", icon: Briefcase },
  { l: "Total Candidates", v: "1,284", c: "+142 this week", icon: Users },
  { l: "Shortlisted", v: "86", c: "+12 this week", icon: CheckCircle2 },
  { l: "Scheduled Interviews", v: "18", c: "+5 this week", icon: Calendar },
];

const pipeline = [
  { l: "Uploaded", v: 4280 }, { l: "Parsed", v: 4192 }, { l: "Matched", v: 1840 },
  { l: "Shortlisted", v: 612 }, { l: "Screened", v: 348 }, { l: "Scheduled", v: 96 },
];
const maxP = Math.max(...pipeline.map((p) => p.v));

function Dashboard() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.03em]">Good morning, Sarah</h1>
          <p className="text-muted-foreground mt-1 text-sm">Your AI agent processed 142 candidates overnight.</p>
        </div>
        <Link to="/app/jobs" className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold">
          <Sparkles className="h-4 w-4" /> New job
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.l} className="glass rounded-2xl border border-white/70 p-5 shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-muted-foreground font-medium">{k.l}</div>
                <div className="text-3xl font-bold tracking-tight mt-1">{k.v}</div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <k.icon className="h-4 w-4" />
              </div>
            </div>
            <div className="text-xs text-success font-medium mt-3">{k.c}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-2xl border border-white/70 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold">Recruitment Pipeline</h3>
              <p className="text-xs text-muted-foreground">Last 30 days · all roles</p>
            </div>
          </div>
          <div className="space-y-3">
            {pipeline.map((s) => (
              <div key={s.l}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium">{s.l}</span>
                  <span className="text-muted-foreground">{s.v.toLocaleString()}</span>
                </div>
                <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full btn-primary-gradient" style={{ width: `${(s.v / maxP) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl border border-white/70 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Live AI Activity</h3>
            <span className="flex items-center gap-1.5 text-xs text-success font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> Live
            </span>
          </div>
          <div className="space-y-2 max-h-[340px] overflow-auto no-scrollbar">
            {aiActivity.map((a) => (
              <div key={a.id} className="flex items-start gap-3 py-2 border-b border-border/40 last:border-0">
                <div className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                  a.status === "error" ? "bg-destructive" : a.status === "running" ? "bg-warning animate-pulse" : "bg-primary"
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm leading-snug">{a.text}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl border border-white/70 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Candidates</h3>
            <Link to="/app/candidates" className="text-xs text-primary font-medium inline-flex items-center gap-1">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="text-left font-medium py-2">Name</th>
                <th className="text-left font-medium py-2">Match</th>
                <th className="text-left font-medium py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {candidates.slice(0, 5).map((c) => (
                <tr key={c.id} className="border-b border-border/40 last:border-0">
                  <td className="py-2.5">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.title}</div>
                  </td>
                  <td className="py-2.5"><span className="font-semibold text-primary">{c.match}%</span></td>
                  <td className="py-2.5"><StatusPill s={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="glass rounded-2xl border border-white/70 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Jobs</h3>
            <Link to="/app/jobs" className="text-xs text-primary font-medium inline-flex items-center gap-1">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {jobs.slice(0, 5).map((j) => (
              <div key={j.id} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                <div>
                  <div className="font-medium text-sm">{j.title}</div>
                  <div className="text-xs text-muted-foreground">{j.dept} · {j.location}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{j.applicants}</div>
                  <div className="text-[11px] text-muted-foreground">applicants</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatusPill({ s }: { s: string }) {
  const map: Record<string, string> = {
    New: "bg-muted text-muted-foreground",
    Parsed: "bg-blue-50 text-blue-700",
    Matched: "bg-violet-50 text-violet-700",
    Shortlisted: "bg-primary/10 text-primary",
    Screened: "bg-amber-50 text-amber-700",
    Scheduled: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-rose-50 text-rose-700",
    Open: "bg-emerald-50 text-emerald-700",
    Paused: "bg-amber-50 text-amber-700",
    Closed: "bg-muted text-muted-foreground",
  };
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${map[s] ?? "bg-muted"}`}>{s}</span>;
}
