import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Calendar as CalIcon, Clock, Sparkles } from "lucide-react";
import { candidates } from "@/lib/mock-data";

export const Route = createFileRoute("/app/scheduling")({
  component: SchedulingPage,
});

function SchedulingPage() {
  const [view, setView] = useState<"calendar" | "table">("calendar");
  const scheduled = candidates.slice(0, 8).map((c, i) => ({
    ...c,
    date: ["Mon", "Tue", "Wed", "Thu", "Fri"][i % 5],
    day: 10 + i,
    time: `${9 + (i % 7)}:00`,
  }));
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const hours = ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.03em]">Interview Scheduling</h1>
          <p className="text-muted-foreground mt-1 text-sm">AI-negotiated interview slots across hiring managers.</p>
        </div>
        <div className="glass rounded-lg border border-border p-1 flex">
          {(["calendar", "table"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize ${view === v ? "bg-primary text-white" : "text-muted-foreground"}`}>{v}</button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        <div className="glass rounded-2xl border border-white/70 p-5 shadow-soft">
          {view === "calendar" ? (
            <div>
              <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-1 mb-2">
                <div />
                {days.map((d, i) => (
                  <div key={d} className="text-center">
                    <div className="text-xs text-muted-foreground">{d}</div>
                    <div className="text-lg font-semibold">{10 + i}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-1">
                {hours.map((h) => (
                  <>
                    <div key={h} className="text-xs text-muted-foreground text-right pr-2 py-3">{h}</div>
                    {days.map((d, di) => {
                      const ev = scheduled.find((s) => s.time === h && days.indexOf(s.date) === di);
                      return (
                        <div key={`${h}-${d}`} className="h-14 rounded-lg border border-border/40 bg-white/40 p-1">
                          {ev && (
                            <div className="h-full rounded-md bg-primary/10 border border-primary/30 p-1.5 text-[10px] cursor-pointer hover:bg-primary/20 transition">
                              <div className="font-semibold text-primary truncate">{ev.name}</div>
                              <div className="text-muted-foreground truncate">{ev.title}</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </>
                ))}
              </div>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr><th className="text-left font-medium pb-2">Candidate</th><th className="text-left font-medium pb-2">Date</th><th className="text-left font-medium pb-2">Time</th><th className="text-left font-medium pb-2">Status</th></tr>
              </thead>
              <tbody>
                {scheduled.map((s) => (
                  <tr key={s.id} className="border-t border-border/40">
                    <td className="py-3 font-semibold">{s.name}</td>
                    <td className="py-3">{s.date} {s.day}</td>
                    <td className="py-3">{s.time}</td>
                    <td className="py-3"><span className="inline-flex rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[11px] font-medium">Confirmed</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="glass rounded-2xl border border-white/70 p-5 shadow-soft h-fit">
          <h3 className="font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> AI Recommended slots</h3>
          <p className="text-xs text-muted-foreground mt-1">Best windows across panel availability.</p>
          <div className="mt-4 space-y-2">
            {[
              { c: "Aarav Patel", t: "Tomorrow · 2:00 PM", p: 96 },
              { c: "Liam Chen", t: "Wed · 10:30 AM", p: 92 },
              { c: "Sofia Rodriguez", t: "Wed · 3:00 PM", p: 88 },
              { c: "Maya Okafor", t: "Thu · 11:00 AM", p: 85 },
            ].map((s) => (
              <div key={s.c} className="rounded-xl border border-border/60 p-3 bg-white/60">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{s.c}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Clock className="h-3 w-3" />{s.t}</div>
                  </div>
                  <div className="text-xs font-bold text-primary">{s.p}%</div>
                </div>
                <button className="mt-2 w-full btn-primary-gradient rounded-lg px-3 py-1.5 text-xs font-semibold">Confirm</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
