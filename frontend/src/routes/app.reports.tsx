import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText, CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { candidates } from "@/lib/mock-data";

export const Route = createFileRoute("/app/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  const [decisions, setDecisions] = useState<Record<string, "accepted" | "rejected">>({});

  const decide = (id: string, decision: "accepted" | "rejected") => {
    setDecisions((prev) => ({ ...prev, [id]: decision }));
  };

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.03em]">Reports</h1>
        <p className="text-muted-foreground mt-1 text-sm">Executive summaries for every shortlisted candidate.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {candidates.slice(0, 6).map((c) => {
          const decision = decisions[c.id];
          return (
            <div key={c.id} className="glass rounded-2xl border border-white/70 p-6 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary to-primary-glow" />
                  <div>
                    <div className="font-bold">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.title}</div>
                  </div>
                </div>
                <button className="glass rounded-lg border border-border px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5" /> PDF
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
                {[
                  { l: "Resume analysis", v: `${c.match}%` },
                  { l: "JD match", v: `${c.match - 4}%` },
                  { l: "Screening", v: `${c.score}/100` },
                  { l: "Communication", v: `${c.score + 2}/100` },
                ].map((s) => (
                  <div key={s.l} className="rounded-lg border border-border/60 p-3 bg-white/60">
                    <div className="text-[11px] text-muted-foreground">{s.l}</div>
                    <div className="text-lg font-bold mt-0.5">{s.v}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-3">
                <div className="text-xs font-semibold text-primary flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" /> Overall: {c.recommendation}</div>
                <div className="mt-1 text-xs text-muted-foreground">Overall score: <span className="font-bold text-foreground">{Math.round((c.match + c.score) / 2)}/100</span></div>
              </div>

              <div className="mt-4 border-t border-border/60 pt-3">
                <button className="w-full text-xs font-medium text-primary inline-flex items-center justify-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> View full report
                </button>

                <div className="mt-3 flex items-center gap-2">
                  {decision ? (
                    <div className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                      decision === "accepted"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}>
                      {decision === "accepted" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {decision === "accepted" ? "Accepted" : "Rejected"}
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => decide(c.id, "accepted")}
                        className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => decide(c.id, "rejected")}
                        className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
