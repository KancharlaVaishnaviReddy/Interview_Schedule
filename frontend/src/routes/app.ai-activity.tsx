import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, XCircle, Loader2, Activity } from "lucide-react";
import { aiActivity } from "@/lib/mock-data";

export const Route = createFileRoute("/app/ai-activity")({
  component: AIActivityPage,
});

function AIActivityPage() {
  const stats = [
    { l: "Tasks today", v: "1,482", c: "+12%" },
    { l: "Success rate", v: "99.2%", c: "+0.4%" },
    { l: "Avg latency", v: "1.8s", c: "-220ms" },
    { l: "Queue depth", v: "24", c: "stable" },
  ];
  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.03em]">AI Activity</h1>
        <p className="text-muted-foreground mt-1 text-sm">Live operations dashboard for your hiring agent.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.l} className="glass rounded-2xl border border-white/70 p-5 shadow-soft">
            <div className="text-xs text-muted-foreground">{s.l}</div>
            <div className="text-3xl font-bold mt-1">{s.v}</div>
            <div className="text-xs text-primary font-medium mt-2">{s.c}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-2xl border border-white/70 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /> Live workflow timeline</h3>
            <span className="text-xs text-success font-medium flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />Streaming</span>
          </div>
          <div className="space-y-1">
            {[...aiActivity, ...aiActivity].map((a, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5 border-b border-border/40 last:border-0">
                <div className="shrink-0">
                  {a.status === "error" ? <XCircle className="h-4 w-4 text-destructive" /> :
                   a.status === "running" ? <Loader2 className="h-4 w-4 text-warning animate-spin" /> :
                   <CheckCircle2 className="h-4 w-4 text-success" />}
                </div>
                <div className="flex-1 text-sm">{a.text}</div>
                <div className="text-xs text-muted-foreground">{a.time}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass rounded-2xl border border-white/70 p-5 shadow-soft">
            <h3 className="font-semibold text-sm mb-3">Queue status</h3>
            {[
              { l: "Resume parsing", v: 8, t: "running" },
              { l: "Matching", v: 12, t: "queued" },
              { l: "Screening calls", v: 3, t: "running" },
              { l: "Reports", v: 1, t: "queued" },
            ].map((q) => (
              <div key={q.l} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                <div className="text-sm">{q.l}</div>
                <div className="text-xs font-medium text-muted-foreground">{q.v} {q.t}</div>
              </div>
            ))}
          </div>
          <div className="glass rounded-2xl border border-white/70 p-5 shadow-soft">
            <h3 className="font-semibold text-sm mb-3">Recent failures</h3>
            <div className="text-xs text-muted-foreground">3 failures in the last 24 hours · all auto-retried successfully.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
