import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Brain, Phone, Calendar, Users } from "lucide-react";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
});

const cats = [
  { id: "org", label: "Organization", icon: Building2 },
  { id: "ai", label: "AI Configuration", icon: Brain },
  { id: "tel", label: "Telephony", icon: Phone },
  { id: "cal", label: "Calendar", icon: Calendar },
  { id: "users", label: "User Management", icon: Users },
];

function SettingsPage() {
  const [tab, setTab] = useState("org");
  return (
    <div className="space-y-5 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-bold tracking-[-0.03em]">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">Manage organization, AI behavior, and integrations.</p>
      </div>
      <div className="grid lg:grid-cols-[240px_1fr] gap-4">
        <div className="glass rounded-2xl border border-white/70 p-3 shadow-soft h-fit">
          {cats.map((c) => (
            <button
              key={c.id}
              onClick={() => setTab(c.id)}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                tab === c.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              <c.icon className="h-4 w-4" /> {c.label}
            </button>
          ))}
        </div>

        <div className="glass rounded-2xl border border-white/70 p-7 shadow-soft space-y-5">
          {tab === "org" && (
            <>
              <h2 className="text-xl font-bold">Organization</h2>
              <Row l="Organization name" v="Acme Corporation" />
              <Row l="Workspace URL" v="acme.hireflow.io" />
              <Row l="Default timezone" v="America/Los_Angeles" />
              <Row l="Hiring brand color" v="#2F6DF6" />
            </>
          )}
          {tab === "ai" && (
            <>
              <h2 className="text-xl font-bold">AI Configuration</h2>
              <Row l="Matching strictness" v="Balanced" />
              <Row l="Auto-shortlist threshold" v="80%" />
              <Row l="Auto-reject threshold" v="40%" />
              <Toggle l="Auto-schedule screening calls" />
              <Toggle l="Generate AI explanations for every score" />
            </>
          )}
          {tab === "tel" && (
            <>
              <h2 className="text-xl font-bold">Telephony</h2>
              <Row l="Provider" v="Twilio · Connected" />
              <Row l="Outbound number" v="+1 (415) 555-0142" />
              <Row l="Voice model" v="Hireflow Voice v2" />
            </>
          )}
          {tab === "cal" && (
            <>
              <h2 className="text-xl font-bold">Calendar</h2>
              <Row l="Google Workspace" v="Connected" />
              <Row l="Microsoft 365" v="Not connected" />
              <Row l="Default interview length" v="45 minutes" />
            </>
          )}
          {tab === "users" && (
            <>
              <h2 className="text-xl font-bold">User Management</h2>
              {[
                { n: "Sarah Chen", r: "Head of Talent · Admin" },
                { n: "Marcus Webb", r: "Recruiter" },
                { n: "Priya Raman", r: "Recruiter" },
                { n: "Daniel O'Brien", r: "Hiring Manager" },
              ].map((u) => (
                <div key={u.n} className="flex items-center gap-3 py-3 border-b border-border/40 last:border-0">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary-glow" />
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{u.n}</div>
                    <div className="text-xs text-muted-foreground">{u.r}</div>
                  </div>
                  <button className="text-xs text-primary font-medium">Manage</button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ l, v }: { l: string; v: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
      <div className="text-sm font-medium">{l}</div>
      <div className="text-sm text-muted-foreground">{v}</div>
    </div>
  );
}
function Toggle({ l }: { l: string }) {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
      <div className="text-sm font-medium">{l}</div>
      <button onClick={() => setOn(!on)} className={`w-10 h-6 rounded-full p-0.5 transition ${on ? "bg-primary" : "bg-muted"}`}>
        <div className={`h-5 w-5 rounded-full bg-white transition-transform ${on ? "translate-x-4" : ""}`} />
      </button>
    </div>
  );
}
