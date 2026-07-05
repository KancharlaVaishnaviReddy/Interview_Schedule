import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, PhoneIncoming, PhoneCall, X, Play } from "lucide-react";
import { candidates } from "@/lib/mock-data";

export const Route = createFileRoute("/app/screening")({
  component: ScreeningPage,
});

const tabs = ["Pending", "In Progress", "Completed"] as const;

function ScreeningPage() {
  const [tab, setTab] = useState<typeof tabs[number]>("Completed");
  const [transcript, setTranscript] = useState<string | null>(null);

  const groups = {
    Pending: candidates.slice(0, 4).map(c => ({ ...c, dur: "—" })),
    "In Progress": candidates.slice(4, 6).map(c => ({ ...c, dur: "3m 12s" })),
    Completed: candidates.slice(6, 16).map(c => ({ ...c, dur: `${5 + Math.floor(Math.random() * 8)}m ${Math.floor(Math.random()*59)}s` })),
  };

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.03em]">Screening Calls</h1>
        <p className="text-muted-foreground mt-1 text-sm">AI-conducted first-round calls and transcripts.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { l: "Pending", v: groups.Pending.length, i: PhoneIncoming, c: "text-warning" },
          { l: "In Progress", v: groups["In Progress"].length, i: PhoneCall, c: "text-primary" },
          { l: "Completed", v: groups.Completed.length, i: Phone, c: "text-success" },
        ].map((s) => (
          <div key={s.l} className="glass rounded-2xl border border-white/70 p-5 shadow-soft flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">{s.l}</div>
              <div className="text-3xl font-bold mt-1">{s.v}</div>
            </div>
            <s.i className={`h-8 w-8 ${s.c}`} />
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl border border-white/70 shadow-soft overflow-hidden">
        <div className="border-b border-border/60 px-4 flex gap-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition ${
                tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {t} <span className="text-xs ml-1">({groups[t].length})</span>
            </button>
          ))}
        </div>
        <table className="w-full text-sm">
          <thead className="bg-white/40 text-xs text-muted-foreground">
            <tr>
              {["Candidate", "Status", "Duration", "Score", ""].map((h) => (
                <th key={h} className="text-left font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups[tab].map((c) => (
              <tr key={c.id} className="border-t border-border/40 hover:bg-white/60">
                <td className="px-4 py-3">
                  <div className="font-semibold">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.title}</div>
                </td>
                <td className="px-4 py-3"><span className="inline-flex rounded-full bg-primary/10 text-primary text-[11px] font-medium px-2 py-0.5">{tab}</span></td>
                <td className="px-4 py-3">{c.dur}</td>
                <td className="px-4 py-3 font-semibold">{tab === "Completed" ? `${c.score}/100` : "—"}</td>
                <td className="px-4 py-3 text-right">
                  {tab === "Completed" && (
                    <button onClick={() => setTranscript(c.name)} className="text-xs font-medium text-primary">View transcript</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {transcript && <TranscriptDrawer name={transcript} onClose={() => setTranscript(null)} />}
    </div>
  );
}

function TranscriptDrawer({ name, onClose }: { name: string; onClose: () => void }) {
  const lines = [
    { s: "Agent", t: "Hi, this is Riley from Acme Corp. Is this a good time to chat about the Senior Frontend Engineer role?" },
    { s: "Candidate", t: "Yes, absolutely. Thanks for reaching out." },
    { s: "Agent", t: "Great. Could you tell me about a recent frontend project you led end-to-end?" },
    { s: "Candidate", t: "Sure. At my last role I rebuilt our checkout flow in Next.js. Lifted conversion by 18%." },
    { s: "Agent", t: "Impressive. What was the most technically challenging part?" },
    { s: "Candidate", t: "Coordinating real-time updates across three services without breaking optimistic UI." },
  ];
  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" />
      <div className="relative w-full max-w-xl h-full bg-white shadow-glow overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 glass-strong border-b border-border/60 px-6 py-4 flex items-center justify-between">
          <div>
            <div className="font-bold">{name}</div>
            <div className="text-xs text-muted-foreground">Screening transcript · 8m 42s</div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-accent"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-6 space-y-4">
          <button className="btn-primary-gradient w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">
            <Play className="h-4 w-4" /> Play recording
          </button>
          <div className="space-y-3">
            {lines.map((l, i) => (
              <div key={i} className={`rounded-2xl p-3 max-w-[85%] ${l.s === "Agent" ? "bg-secondary" : "bg-primary/10 text-foreground ml-auto"}`}>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{l.s}</div>
                <div className="text-sm">{l.t}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
