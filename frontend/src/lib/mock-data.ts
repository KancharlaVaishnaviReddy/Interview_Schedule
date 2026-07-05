// Shared mock data for the app
export type Job = {
  id: string; title: string; dept: string; location: string; type: string;
  status: "Open" | "Paused" | "Closed"; applicants: number; shortlisted: number;
  skills: string[]; posted: string; description: string;
};
export const jobs: Job[] = [
  { id: "j1", title: "Senior Frontend Engineer", dept: "Engineering", location: "Remote · NA", type: "Full-time", status: "Open", applicants: 184, shortlisted: 12, skills: ["React", "TypeScript", "Next.js", "GraphQL", "CSS"], posted: "5d ago", description: "Build delightful UI for enterprise customers. Own the frontend platform." },
  { id: "j2", title: "Product Designer", dept: "Design", location: "London", type: "Full-time", status: "Open", applicants: 96, shortlisted: 8, skills: ["Figma", "Prototyping", "Design Systems", "Research"], posted: "2d ago", description: "Shape the next generation of recruiting software." },
  { id: "j3", title: "AI/ML Engineer", dept: "Engineering", location: "Remote · EU", type: "Full-time", status: "Open", applicants: 142, shortlisted: 9, skills: ["Python", "PyTorch", "LLMs", "RAG", "Vector DBs"], posted: "1w ago", description: "Train and deploy retrieval and ranking models in production." },
  { id: "j4", title: "GTM Lead", dept: "Sales", location: "NYC", type: "Full-time", status: "Paused", applicants: 48, shortlisted: 4, skills: ["B2B SaaS", "Enterprise", "Pipeline"], posted: "2w ago", description: "Drive enterprise expansion." },
  { id: "j5", title: "Customer Success Manager", dept: "CS", location: "Remote", type: "Full-time", status: "Open", applicants: 67, shortlisted: 6, skills: ["SaaS", "Onboarding", "Account Mgmt"], posted: "3d ago", description: "Own the post-sale journey for mid-market customers." },
];

export type Candidate = {
  id: string; name: string; title: string; exp: number; match: number; score: number;
  status: "New" | "Parsed" | "Matched" | "Shortlisted" | "Screened" | "Scheduled" | "Rejected";
  jobId: string; lastActivity: string; email: string; location: string;
  skills: string[]; education: string; recommendation: "Strong Yes" | "Yes" | "Maybe" | "No";
};
const names = ["Aarav Patel", "Liam Chen", "Sofia Rodriguez", "Maya Okafor", "Noah Kim", "Emma Williams", "Lucas Martin", "Ava Nakamura", "Ethan Schwartz", "Mia Andersen", "Oliver Singh", "Isabella Costa", "James Park", "Zara Hassan", "Daniel O'Brien", "Chloe Dubois"];
const titles = ["Senior Frontend Engineer", "Frontend Engineer", "Full-Stack Engineer", "ML Engineer", "Product Designer", "Staff Engineer", "Sr UX Designer", "Engineering Lead"];
const statuses: Candidate["status"][] = ["New", "Parsed", "Matched", "Shortlisted", "Screened", "Scheduled"];
export const candidates: Candidate[] = Array.from({ length: 24 }).map((_, i) => ({
  id: `c${i+1}`,
  name: names[i % names.length],
  title: titles[i % titles.length],
  exp: 2 + (i % 10),
  match: 60 + ((i * 7) % 40),
  score: 55 + ((i * 11) % 45),
  status: statuses[i % statuses.length],
  jobId: jobs[i % jobs.length].id,
  lastActivity: ["2m ago", "12m ago", "1h ago", "3h ago", "Yesterday", "2d ago"][i % 6],
  email: `${names[i % names.length].toLowerCase().replace(/[^a-z]/g, ".")}@mail.com`,
  location: ["San Francisco", "London", "Berlin", "Toronto", "Bangalore", "Singapore"][i % 6],
  skills: ["React", "TypeScript", "Node", "Python", "AWS", "GraphQL", "Figma", "Postgres"].slice(0, 4 + (i % 4)),
  education: ["MS, Stanford", "BS, MIT", "BTech, IIT Bombay", "MS, ETH Zürich", "BS, Waterloo"][i % 5],
  recommendation: (["Strong Yes", "Yes", "Maybe", "No"] as const)[i % 4],
}));

export const aiActivity = [
  { id: 1, type: "parse", text: "Resume parsed — Aarav Patel", time: "just now", status: "success" },
  { id: 2, type: "match", text: "Candidate matched to Senior Frontend Engineer (94%)", time: "12s ago", status: "success" },
  { id: 3, type: "call", text: "Screening call completed — Liam Chen (8m 42s)", time: "1m ago", status: "success" },
  { id: 4, type: "schedule", text: "Interview scheduled — Sofia Rodriguez · Tue 2:00 PM", time: "3m ago", status: "success" },
  { id: 5, type: "rank", text: "Re-ranked candidate pool for ML Engineer", time: "5m ago", status: "success" },
  { id: 6, type: "parse", text: "Failed to parse resume — corrupted PDF", time: "8m ago", status: "error" },
  { id: 7, type: "analyze", text: "JD analyzed — Customer Success Manager", time: "12m ago", status: "success" },
  { id: 8, type: "call", text: "Outbound call in progress — Maya Okafor", time: "now", status: "running" },
];
