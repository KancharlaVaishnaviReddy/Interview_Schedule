import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { candidates, jobs } from "@/lib/mock-data";
import {
  Calendar,
  Clock,
  Phone,
  CheckCircle2,
  Star,
  Users,
  Filter,
  Video,
  MessageSquare,
  ArrowRight,
  Sparkles,
  TrendingUp,
  X,
  Mail,
  MapPin,
  Briefcase,
} from "lucide-react";

export const Route = createFileRoute("/app/next-round")({
  component: NextRoundPage,
});

type Round = "AI HR Interview" | "AI Technical Round" | "AI Hiring Manager" | "AI Final Round";

type NextRoundCandidate = {
  id: string;
  name: string;
  title: string;
  jobId: string;
  email: string;
  location: string;
  voiceScore: number;
  matchScore: number;
  recommendation: "Strong Yes" | "Yes" | "Maybe";
  callDuration: string;
  callDate: string;
  nextRound: Round;
  scheduledFor: string;
  scheduledDay: string;
  scheduledTime: string;
  mode: "Video" | "Phone" | "On-site";
  channel: string;
  aiSummary: string;
  strengths: string[];
  concerns: string[];
  transcript: { speaker: "AI" | "Candidate"; text: string }[];
};

// Build deterministic enriched list from existing candidates that passed voice screening
const roundCycle: Round[] = ["AI HR Interview", "AI Technical Round", "AI Hiring Manager", "AI Final Round"];
const days = ["Today", "Tomorrow", "Wed, Jun 18", "Thu, Jun 19", "Fri, Jun 20", "Mon, Jun 23"];
const times = ["10:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "4:00 PM", "5:30 PM"];

const nextRoundData: NextRoundCandidate[] = candidates
  .filter((c) => ["Screened", "Scheduled", "Shortlisted"].includes(c.status))
  .slice(0, 12)
  .map((c, i) => ({
    id: c.id,
    name: c.name,
    title: c.title,
    jobId: c.jobId,
    email: c.email,
    location: c.location,
    voiceScore: 72 + ((i * 13) % 26),
    matchScore: c.match,
    recommendation: (["Strong Yes", "Yes", "Maybe"] as const)[i % 3],
    callDuration: ["6m 24s", "8m 12s", "11m 03s", "7m 48s", "9m 56s"][i % 5],
    callDate: ["2h ago", "4h ago", "Yesterday", "Yesterday", "2d ago"][i % 5],
    nextRound: roundCycle[i % roundCycle.length],
    scheduledFor: `${days[i % days.length]} · ${times[i % times.length]}`,
    scheduledDay: days[i % days.length],
    scheduledTime: times[i % times.length],
    mode: (["Video", "Phone", "On-site"] as const)[i % 3],
    channel: i % 2 === 0 ? "Zoom" : "Teams",
    aiSummary:
      "Candidate demonstrated strong communication and a clear understanding of role expectations. Background aligns well with team needs. Recommended to proceed to the next round.",
    strengths: ["Clear communication", "Relevant experience", "Strong motivation", "Culture fit signals"].slice(0, 3 + (i % 2)),
    concerns: i % 3 === 2 ? ["Notice period 60+ days", "Salary expectations above band"] : ["Limited exposure to scale"],
    transcript: [
      { speaker: "AI", text: "Hi! Thanks for taking the call. Could you walk me through your most recent role?" },
      { speaker: "Candidate", text: "Sure — I've been leading the platform team for the last two years, focused on performance and DX." },
      { speaker: "AI", text: "What kind of impact have you had on team velocity?" },
      { speaker: "Candidate", text: "We cut build times by 60% and shipped a design-system rollout that unblocked four product squads." },
      { speaker: "AI", text: "Great. What are you looking for in your next role?" },
      { speaker: "Candidate", text: "More ownership end-to-end, and a strong product culture. Remote-friendly is a must." },
    ],
  }));

function recBadge(r: NextRoundCandidate["recommendation"]) {
  if (r === "Strong Yes") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (r === "Yes") return "bg-primary/10 text-primary border-primary/20";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function modeIcon(m: NextRoundCandidate["mode"]) {
  if (m === "Video") return Video;
  if (m === "Phone") return Phone;
  return MapPin;
}

function NextRoundPage() {
  const [roundFilter, setRoundFilter] = useState<Round | "All">("All");
  const [jobFilter, setJobFilter] = useState<string>("all");
  const [selected, setSelected] = useState<NextRoundCandidate | null>(null);

  const filtered = useMemo(
    () =>
      nextRoundData.filter(
        (c) =>
          (roundFilter === "All" || c.nextRound === roundFilter) &&
          (jobFilter === "all" || c.jobId === jobFilter),
      ),
    [roundFilter, jobFilter],
  );

  const stats = useMemo(() => {
    const total = nextRoundData.length;
    const today = nextRoundData.filter((c) => c.scheduledDay === "Today").length;
    const strongYes = nextRoundData.filter((c) => c.recommendation === "Strong Yes").length;
    const avgScore = Math.round(nextRoundData.reduce((a, c) => a + c.voiceScore, 0) / total);
    return { total, today, strongYes, avgScore };
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Auto-scheduled by AI voice agent</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Next Round Interviews</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Candidates that cleared the AI voice screening and are queued for the next human round.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-border bg-white px-3.5 py-2 text-sm font-medium hover:bg-accent">
            Export schedule
          </button>
          <button className="rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90">
            Sync to calendar
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={Users} label="Queued for next round" value={stats.total.toString()} trend="+4 this week" />
        <Kpi icon={Calendar} label="Scheduled today" value={stats.today.toString()} trend="2 video · 1 phone" />
        <Kpi icon={Star} label="Strong Yes from AI" value={stats.strongYes.toString()} trend="Top tier" />
        <Kpi icon={TrendingUp} label="Avg. voice score" value={`${stats.avgScore}%`} trend="+6% vs last week" />
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
          <Filter className="h-3.5 w-3.5" />
          Filter
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", ...roundCycle] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoundFilter(r)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition ${
                roundFilter === r
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="ml-auto">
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

      {/* Candidate queue */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filtered.map((c) => {
          const job = jobs.find((j) => j.id === c.jobId);
          const ModeIcon = modeIcon(c.mode);
          return (
            <article
              key={c.id}
              className="glass rounded-2xl p-5 hover:shadow-lg hover:shadow-primary/5 transition cursor-pointer group"
              onClick={() => setSelected(c)}
            >
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary to-primary-glow text-white grid place-items-center font-semibold text-sm shrink-0">
                  {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{c.name}</h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {c.title} · {job?.title}
                      </p>
                    </div>
                    <span className={`shrink-0 text-[10px] font-medium uppercase tracking-wide px-2 py-1 rounded-full border ${recBadge(c.recommendation)}`}>
                      {c.recommendation}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-primary/5 text-primary text-xs px-2 py-1 font-medium">
                      <ArrowRight className="h-3 w-3" />
                      {c.nextRound}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-accent text-foreground text-xs px-2 py-1">
                      <Phone className="h-3 w-3" />
                      Voice {c.voiceScore}%
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-accent text-foreground text-xs px-2 py-1">
                      <Star className="h-3 w-3" />
                      Match {c.matchScore}%
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-border/70 bg-white/60 p-2.5">
                      <div className="text-muted-foreground mb-0.5 flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> Scheduled
                      </div>
                      <div className="font-medium text-foreground">{c.scheduledDay}</div>
                      <div className="text-muted-foreground">{c.scheduledTime}</div>
                    </div>
                    <div className="rounded-lg border border-border/70 bg-white/60 p-2.5">
                      <div className="text-muted-foreground mb-0.5 flex items-center gap-1">
                        <ModeIcon className="h-3 w-3" /> {c.mode}
                      </div>
                      <div className="font-medium text-foreground truncate">{c.channel}</div>
                      <div className="text-muted-foreground">Channel</div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      AI call · {c.callDuration} · {c.callDate}
                    </span>
                    <span className="text-primary font-medium opacity-0 group-hover:opacity-100 transition">
                      View details →
                    </span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full glass rounded-2xl p-12 text-center text-sm text-muted-foreground">
            No candidates match these filters.
          </div>
        )}
      </div>

      {/* Detail Drawer */}
      {selected && <DetailDrawer candidate={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function Kpi({ icon: Icon, label, value, trend }: { icon: any; label: string; value: string; trend: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{trend}</span>
      </div>
      <div className="mt-4 text-2xl font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

function DetailDrawer({ candidate, onClose }: { candidate: NextRoundCandidate; onClose: () => void }) {
  const job = jobs.find((j) => j.id === candidate.jobId);
  const ModeIcon = modeIcon(candidate.mode);
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative w-full max-w-xl bg-background border-l border-border h-full overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary-glow text-white grid place-items-center font-semibold text-sm">
              {candidate.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
            <div>
              <div className="font-semibold">{candidate.name}</div>
              <div className="text-xs text-muted-foreground">{candidate.title}</div>
            </div>
          </div>
          <button className="p-2 rounded-lg hover:bg-accent" onClick={onClose}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick meta */}
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1">
              <Mail className="h-3 w-3" /> {candidate.email}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1">
              <MapPin className="h-3 w-3" /> {candidate.location}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2 py-1">
              <Briefcase className="h-3 w-3" /> {job?.title}
            </span>
          </div>

          {/* Next round banner */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="text-xs uppercase tracking-wide text-primary font-semibold mb-2">
              Next: {candidate.nextRound}
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">When</div>
                <div className="font-medium">{candidate.scheduledDay}</div>
                <div className="text-xs">{candidate.scheduledTime}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Mode</div>
                <div className="font-medium inline-flex items-center gap-1">
                  <ModeIcon className="h-3.5 w-3.5" /> {candidate.mode}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Channel</div>
                <div className="font-medium">{candidate.channel}</div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="flex-1 rounded-lg bg-primary text-primary-foreground text-sm font-medium py-2 hover:bg-primary/90">
                Confirm slot
              </button>
              <button className="rounded-lg border border-border bg-white text-sm font-medium px-3 py-2 hover:bg-accent">
                Reschedule
              </button>
            </div>
          </div>

          {/* AI Summary */}
          <section>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> AI Voice Screening Summary
            </h4>
            <div className="rounded-xl border border-border bg-white/60 p-4 text-sm text-muted-foreground leading-relaxed">
              {candidate.aiSummary}
            </div>
            <div className="grid grid-cols-3 gap-3 mt-3">
              <ScoreCell label="Voice score" value={candidate.voiceScore} />
              <ScoreCell label="JD match" value={candidate.matchScore} />
              <div className="rounded-lg border border-border bg-white/60 p-3">
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Verdict</div>
                <div className={`mt-1 inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border ${recBadge(candidate.recommendation)}`}>
                  {candidate.recommendation}
                </div>
              </div>
            </div>
          </section>

          {/* Strengths / Concerns */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="text-xs font-semibold text-emerald-700 mb-2 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Strengths
              </div>
              <ul className="space-y-1 text-xs text-emerald-900">
                {candidate.strengths.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="text-xs font-semibold text-amber-700 mb-2">Concerns</div>
              <ul className="space-y-1 text-xs text-amber-900">
                {candidate.concerns.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Transcript */}
          <section>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-primary" /> Call Transcript Highlights
            </h4>
            <div className="space-y-2">
              {candidate.transcript.map((t, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                    t.speaker === "AI"
                      ? "bg-primary/10 text-foreground"
                      : "ml-auto bg-accent text-foreground"
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">{t.speaker}</div>
                  {t.text}
                </div>
              ))}
            </div>
          </section>

          {/* Suggested questions */}
          <section>
            <h4 className="text-sm font-semibold mb-2">AI-suggested questions for HR round</h4>
            <ul className="space-y-2 text-sm">
              {[
                "Walk me through a project where you owned a system end-to-end.",
                "How do you handle ambiguous requirements from stakeholders?",
                "What does your ideal team culture look like?",
                "Tell me about a time you disagreed with a manager — how did you handle it?",
              ].map((q) => (
                <li key={q} className="rounded-lg border border-border bg-white/60 px-3 py-2">
                  {q}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </aside>
    </div>
  );
}

function ScoreCell({ label, value }: { label: string; value: number }) {
  const tone = value >= 85 ? "text-emerald-600" : value >= 70 ? "text-primary" : "text-amber-600";
  return (
    <div className="rounded-lg border border-border bg-white/60 p-3">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`text-lg font-semibold ${tone}`}>{value}%</div>
    </div>
  );
}
