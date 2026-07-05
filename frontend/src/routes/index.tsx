import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight, Sparkles, Zap, Shield, Workflow, BarChart3, Brain,
  Check, Star, Phone, Calendar, FileText, Users
} from "lucide-react";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hireflow — Hire Without the Hassle" },
      { name: "description", content: "AI agent that sources, screens, calls, schedules, and reports — so your team only meets the best candidates." },
    ],
  }),
  component: Landing,
});

function Nav() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-4 left-1/2 z-50 -translate-x-1/2 w-[min(1180px,calc(100%-2rem))]"
    >
      <div className="glass-strong flex items-center justify-between rounded-2xl border border-white/60 px-4 py-2.5 shadow-soft">
        <Logo />
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-muted-foreground">
          {["Product", "Features", "Pricing", "Customers", "Docs"].map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} className="rounded-lg px-3 py-1.5 hover:text-foreground hover:bg-white/60 transition">{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/sign-in" className="hidden sm:inline-flex rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">Sign in</Link>
          <Link to="/sign-up" className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold">
            Get started <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

      </div>
    </motion.header>
  );
}

function Hero() {
  return (
    <section className="relative pt-40 pb-24 md:pt-48 md:pb-32">
      <div className="mx-auto max-w-[1180px] px-6 text-center">
        <motion.a
          href="#features"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass inline-flex items-center gap-2 rounded-full border border-white/70 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-soft"
        >
          <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          Introducing Hireflow Agent v2 — fully autonomous hiring
          <ArrowRight className="h-3 w-3" />
        </motion.a>

        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }}
          className="mt-8 text-5xl md:text-7xl font-bold leading-[1.02] tracking-[-0.04em]"
        >
          Hire without
          <br />
          <span className="bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent">
            the hassle.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="mx-auto mt-6 max-w-2xl text-lg md:text-xl text-muted-foreground"
        >
          One AI agent that sources, screens, calls, scores, and schedules — so your team only meets the best three candidates per role.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          <Link to="/app" className="btn-primary-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold">
            Start hiring free <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="#product" className="glass inline-flex items-center gap-2 rounded-xl border border-white/70 px-6 py-3 text-sm font-semibold">
            Watch 2-min demo
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
          className="mt-4 text-xs text-muted-foreground"
        >
          No credit card · SOC 2 Type II · GDPR
        </motion.div>
      </div>

      <ProductShowcase />
    </section>
  );
}

function ProductShowcase() {
  return (
    <div id="product" className="relative mx-auto mt-16 max-w-[1180px] px-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        animate={{ y: [0, -8, 0] }}
        transition={{ y: { duration: 6, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.8 } }}
        className="relative rounded-[32px] border border-white/70 glass-strong p-3 shadow-glow"
      >
        <div className="rounded-[24px] bg-white overflow-hidden border border-border/60">
          <DashboardMockup />
        </div>
        <div className="absolute -top-12 -left-12 h-48 w-48 rounded-full bg-primary/20 blur-3xl -z-10" />
        <div className="absolute -bottom-12 -right-12 h-56 w-56 rounded-full bg-primary-glow/30 blur-3xl -z-10" />
      </motion.div>
    </div>
  );
}

function DashboardMockup() {
  return (
    <div className="grid grid-cols-12 gap-0 text-left text-xs">
      <aside className="col-span-2 border-r border-border/60 p-3 bg-sidebar/50">
        <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Workspace</div>
        {["Dashboard", "Jobs", "Candidates", "AI Activity", "Interviews", "Reports"].map((i, k) => (
          <div key={i} className={`flex items-center gap-2 rounded-md px-2 py-1.5 mb-0.5 ${k === 0 ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground"}`}>
            <div className={`h-1.5 w-1.5 rounded-sm ${k === 0 ? "bg-primary" : "bg-muted-foreground/40"}`} />
            {i}
          </div>
        ))}
      </aside>
      <main className="col-span-10 p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[15px] font-bold">Good morning, Sarah</div>
            <div className="text-[11px] text-muted-foreground">Your AI agent processed 142 candidates overnight</div>
          </div>
          <div className="flex gap-1.5">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary to-primary-glow" />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { l: "Active Jobs", v: "24", c: "+3" },
            { l: "Candidates", v: "1,284", c: "+142" },
            { l: "Shortlisted", v: "86", c: "+12" },
            { l: "Interviews", v: "18", c: "+5" },
          ].map((k) => (
            <div key={k.l} className="rounded-xl border border-border/60 p-3 bg-white">
              <div className="text-[10px] text-muted-foreground">{k.l}</div>
              <div className="text-xl font-bold mt-0.5">{k.v}</div>
              <div className="text-[10px] text-success font-medium">{k.c} this week</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 rounded-xl border border-border/60 p-3 bg-white">
            <div className="text-[11px] font-semibold mb-2">Recruitment pipeline</div>
            <div className="flex items-end gap-1.5 h-24">
              {[40, 65, 55, 80, 70, 90, 75, 85, 60, 95, 70, 88].map((h, i) => (
                <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-primary/30 to-primary" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border/60 p-3 bg-white">
            <div className="text-[11px] font-semibold mb-2">AI Activity</div>
            {[
              { t: "Resume parsed", d: "2s ago" },
              { t: "Candidate ranked", d: "12s ago" },
              { t: "Call completed", d: "1m ago" },
              { t: "Interview scheduled", d: "3m ago" },
            ].map((a) => (
              <div key={a.t} className="flex items-center gap-2 py-1.5 border-b border-border/40 last:border-0">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                <div className="flex-1 text-[10px]">{a.t}</div>
                <div className="text-[9px] text-muted-foreground">{a.d}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function LogosRow() {
  const logos = ["Acme Corp", "Linear", "Vercel", "Notion", "Stripe", "Framer", "Loom"];
  return (
    <section className="py-20">
      <div className="mx-auto max-w-[1180px] px-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Trusted by hiring teams at</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-60">
          {logos.map((l) => (
            <div key={l} className="text-xl font-bold tracking-tight text-foreground/70">{l}</div>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: FileText, title: "JD intelligence", desc: "Upload any job description. The agent extracts required skills, must-haves, and seniority signals automatically." },
  { icon: Brain, title: "Resume parsing", desc: "Bulk-import thousands of resumes. Structured profiles ready in seconds — no manual data entry." },
  { icon: Workflow, title: "Smart matching", desc: "Multi-dimensional scoring across skills, experience, projects, and culture fit." },
  { icon: Phone, title: "AI screening calls", desc: "Natural-sounding voice agent runs first-round calls 24/7. Full transcript and signal scoring." },
  { icon: Calendar, title: "Interview scheduling", desc: "The agent negotiates calendars with shortlisted candidates and hiring managers." },
  { icon: BarChart3, title: "Executive reports", desc: "PDF-ready briefs per candidate. JD fit, screening evaluation, and recommendation." },
];

function Features() {
  return (
    <section id="features" className="py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">Platform</div>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-[-0.035em]">One agent. Every hiring step.</h2>
          <p className="mt-4 text-lg text-muted-foreground">From job description to signed offer, a single autonomous agent runs the playbook your best recruiter would.</p>
        </div>
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl border border-white/70 p-6 shadow-soft hover:shadow-elevated hover:-translate-y-1 transition-all"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <div className="text-[17px] font-semibold">{f.title}</div>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Analytics() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-[1180px] px-6 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">Analytics</div>
          <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-[-0.035em]">See hiring as a system, not a spreadsheet.</h2>
          <p className="mt-4 text-lg text-muted-foreground">Live pipeline visibility, conversion math, and agent operations — in one calm dashboard.</p>
          <ul className="mt-8 space-y-3">
            {[
              "Pipeline conversion at every stage",
              "Per-role velocity and time-to-shortlist",
              "Agent throughput and queue health",
              "Per-recruiter and per-team breakdowns",
            ].map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="h-3 w-3" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="glass-strong rounded-3xl border border-white/70 p-6 shadow-elevated"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-semibold">Pipeline this quarter</div>
            <div className="flex gap-1 text-[10px] font-medium text-muted-foreground">
              {["1W", "1M", "1Q", "1Y"].map((t, i) => (
                <span key={t} className={`px-2 py-0.5 rounded-md ${i === 2 ? "bg-primary text-white" : ""}`}>{t}</span>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {[
              { l: "Uploaded", v: 4280, p: 100 },
              { l: "Parsed", v: 4192, p: 98 },
              { l: "Matched", v: 1840, p: 43 },
              { l: "Shortlisted", v: 612, p: 14 },
              { l: "Screened", v: 348, p: 8 },
              { l: "Scheduled", v: 96, p: 2.2 },
            ].map((s) => (
              <div key={s.l}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium">{s.l}</span>
                  <span className="text-muted-foreground">{s.v.toLocaleString()}</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full btn-primary-gradient" style={{ width: `${s.p}%` }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const testimonials = [
  { n: "Sarah Chen", r: "Head of Talent, Acme", q: "We went from 14-day shortlists to 14-hour shortlists. The agent does the boring 80% so my team can do the human 20%." },
  { n: "Marcus Webb", r: "VP People, Northwind", q: "Hireflow's screening calls are indistinguishable from a junior recruiter — and they run at 3am across timezones." },
  { n: "Priya Raman", r: "Recruiting Lead, Vertex", q: "It's the first tool that actually reduced my workload instead of adding another tab to check." },
];

function Testimonials() {
  return (
    <section id="customers" className="py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <h2 className="text-4xl md:text-5xl font-bold tracking-[-0.035em] text-center">Loved by recruiting leaders.</h2>
        <div className="mt-14 grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl border border-white/70 p-6 shadow-soft"
            >
              <div className="flex gap-0.5 text-warning">
                {Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4 fill-current" />)}
              </div>
              <p className="mt-4 text-[15px] leading-relaxed">"{t.q}"</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary-glow" />
                <div>
                  <div className="text-sm font-semibold">{t.n}</div>
                  <div className="text-xs text-muted-foreground">{t.r}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const plans = [
  { n: "Starter", p: "$0", d: "For small teams trying out AI hiring.", f: ["1 active job", "50 candidates / mo", "AI matching & ranking", "Email support"], cta: "Start free" },
  { n: "Growth", p: "$499", d: "For teams hiring at speed.", f: ["Unlimited jobs", "2,500 candidates / mo", "AI screening calls", "Calendar integration", "Priority support"], cta: "Start trial", highlight: true },
  { n: "Enterprise", p: "Custom", d: "For org-wide deployments.", f: ["Unlimited everything", "SSO + SCIM", "Custom AI tuning", "Dedicated CSM", "SOC 2 + DPA"], cta: "Contact sales" },
];

function Pricing() {
  return (
    <section id="pricing" className="py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="text-center">
          <h2 className="text-4xl md:text-5xl font-bold tracking-[-0.035em]">Simple, scaling pricing.</h2>
          <p className="mt-3 text-lg text-muted-foreground">Start free. Upgrade as your hiring scales.</p>
        </div>
        <div className="mt-14 grid md:grid-cols-3 gap-5 items-stretch">
          {plans.map((p) => (
            <div
              key={p.n}
              className={`relative rounded-2xl border p-7 flex flex-col ${
                p.highlight
                  ? "glass-strong border-primary/40 shadow-glow scale-[1.02]"
                  : "glass border-white/70 shadow-soft"
              }`}
            >
              {p.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 btn-primary-gradient rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Most popular
                </div>
              )}
              <div className="text-sm font-semibold text-primary">{p.n}</div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-5xl font-bold tracking-tight">{p.p}</span>
                {p.p.startsWith("$") && p.p !== "$0" && <span className="text-sm text-muted-foreground">/mo</span>}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{p.d}</p>
              <ul className="mt-6 space-y-2.5 flex-1">
                {p.f.map((x) => (
                  <li key={x} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    {x}
                  </li>
                ))}
              </ul>
              <Link
                to="/app"
                className={`mt-7 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold ${
                  p.highlight ? "btn-primary-gradient" : "glass border border-white/70"
                }`}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="cta-gradient relative overflow-hidden rounded-[32px] p-12 md:p-20 text-center text-white shadow-glow">
          <Sparkles className="absolute top-8 left-8 h-6 w-6 opacity-40" />
          <Zap className="absolute bottom-8 right-8 h-6 w-6 opacity-40" />
          <h2 className="text-4xl md:text-6xl font-bold tracking-[-0.04em]">Hire your next role this week.</h2>
          <p className="mt-5 text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
            Spin up your first AI-powered pipeline in under 5 minutes. No credit card required.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary shadow-soft">
              Open the app <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 backdrop-blur px-6 py-3 text-sm font-semibold">
              Talk to sales
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60 py-12">
      <div className="mx-auto max-w-[1180px] px-6 flex flex-wrap items-center justify-between gap-4">
        <Logo />
        <div className="text-xs text-muted-foreground">© 2026 Hireflow Inc. All rights reserved.</div>
        <div className="flex gap-5 text-xs text-muted-foreground">
          <a href="#">Privacy</a><a href="#">Terms</a><a href="#">Security</a><a href="#">Status</a>
        </div>
      </div>
    </footer>
  );
}

function Landing() {
  return (
    <div className="ambient-bg min-h-screen">
      <Nav />
      <Hero />
      <LogosRow />
      <Features />
      <Analytics />
      <Testimonials />
      <Pricing />
      <FinalCTA />
      <Footer />
    </div>
  );
}
