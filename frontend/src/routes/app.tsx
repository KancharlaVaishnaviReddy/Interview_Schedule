import { Link, Outlet, useLocation, createFileRoute } from "@tanstack/react-router";
import { LayoutDashboard, Briefcase, Users, Activity, Phone, Calendar, FileBarChart, Settings, Search, Bell, ChevronDown, UserCheck, Star } from "lucide-react";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/app")({
  component: AppShell,
});

type NavItem = { to: string; icon: any; label: string; exact?: boolean };
const nav: NavItem[] = [
  { to: "/app", icon: LayoutDashboard, label: "Dashboard", exact: true },
  { to: "/app/jobs", icon: Briefcase, label: "Jobs" },
  { to: "/app/resume-screening", icon: FileBarChart, label: "Resume Screening" },
  { to: "/app/candidates", icon: Users, label: "Candidates" },
  { to: "/app/ai-activity", icon: Activity, label: "AI Activity" },
  { to: "/app/screening", icon: Phone, label: "Screening Calls" },
  { to: "/app/shortlist", icon: Star, label: "AI Shortlist" },
  { to: "/app/scheduling", icon: Calendar, label: "Interviews" },
  { to: "/app/next-round", icon: UserCheck, label: "Next Round" },
  { to: "/app/reports", icon: FileBarChart, label: "Reports" },
  { to: "/app/settings", icon: Settings, label: "Settings" },
];

function AppShell() {
  const loc = useLocation();
  return (
    <div className="ambient-bg min-h-screen flex">
      <aside className="w-60 shrink-0 border-r border-sidebar-border bg-sidebar/70 backdrop-blur flex flex-col">
        <div className="p-5 border-b border-sidebar-border">
          <Logo />
        </div>
        <div className="px-3 py-4 border-b border-sidebar-border">
          <button className="w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 hover:bg-sidebar-accent text-sm">
            <span className="flex items-center gap-2 min-w-0">
              <div className="h-6 w-6 rounded-md bg-gradient-to-br from-primary to-primary-glow shrink-0" />
              <span className="font-semibold truncate">Acme Corp</span>
            </span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {nav.map((n) => {
            const active = n.exact ? loc.pathname === n.to : loc.pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
                }`}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary-glow" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">Sarah Chen</div>
              <div className="text-xs text-muted-foreground truncate">Head of Talent</div>
            </div>
          </div>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 glass-strong border-b border-border/60 px-6 py-3 flex items-center gap-4">
          <div className="flex-1 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              placeholder="Search candidates, jobs, transcripts…"
              className="w-full rounded-xl border border-border bg-white/60 pl-9 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground border border-border rounded px-1.5 py-0.5">⌘K</kbd>
          </div>
          <button className="relative rounded-lg p-2 hover:bg-accent">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
          </button>
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary-glow" />
        </header>
        <main className="flex-1 p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
