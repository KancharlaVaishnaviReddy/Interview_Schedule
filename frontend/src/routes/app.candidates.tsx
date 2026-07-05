import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Search, Phone, Mail, FileText, CheckCircle, XCircle, PhoneCall, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/candidates")({
  component: CandidatesPage,
});

function CandidatesPage() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [callingId, setCallingId] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);

  const fetchCandidates = async () => {
    try {
      const sessionStr = localStorage.getItem("session");
      if (!sessionStr) {
        toast.error("No session found. Please log in again.");
        return;
      }
      const session = JSON.parse(sessionStr);
      const response = await fetch("http://localhost:8000/candidates", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      } );
      const data = await response.json();
      if (response.ok) {
        setCandidates(data.data || []);
      } else {
        toast.error("Failed to load candidates");
      }
    } catch (err) {
      console.error("Fetch Candidates Error:", err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleCall = async (candidate: any) => {
    console.log("Call button clicked for:", candidate.full_name);
    
    if (!candidate.phone_number || candidate.phone_number === "Not Provided") {
      toast.error("Candidate does not have a valid phone number.");
      return;
    }

    setCallingId(candidate.id);
    toast.info(`Initiating call to ${candidate.full_name}...`);

    try {
      const sessionStr = localStorage.getItem("session");
      const session = JSON.parse(sessionStr || "{}");
      
      console.log("Sending request to backend...");
      const response = await fetch(`http://localhost:8000/call/initiate/${candidate.id}`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json"
        },
      } );

      const data = await response.json();
      console.log("Backend Response:", data);

      if (response.ok) {
        toast.success(`Call placed successfully! SID: ${data.call_sid}`);
        fetchCandidates(); // Refresh to show status
      } else {
        console.error("Backend Error Detail:", data.detail);
        toast.error(data.detail || "Backend failed to initiate call.");
      }
    } catch (err) {
      console.error("Network/Request Error:", err);
      toast.error("Network error. Is the backend running?");
    } finally {
      setCallingId(null);
    }
  };

  const filtered = candidates.filter(
    (c) =>
      c.full_name.toLowerCase().includes(q.toLowerCase()) ||
      c.best_job.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Candidates</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Review screened candidates and initiate AI voice interviews.
          </p>
        </div>
      </div>

      <div className="glass p-4 rounded-2xl border border-white/60 shadow-soft flex items-center gap-3">
        <Search className="h-5 w-5 text-muted-foreground ml-2" />
        <input
          type="text"
          placeholder="Search candidates by name or role..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm"
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading candidates...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No candidates found.</div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            {filtered.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedCandidate(c)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedCandidate?.id === c.id
                    ? "bg-primary/5 border-primary/30 shadow-md"
                    : "bg-white/60 border-border/60 hover:bg-white/80"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg">{c.full_name}</h3>
                  <span className="text-xs font-bold px-2 py-1 rounded-full bg-primary/10 text-primary">
                    {c.matching_score}%
                  </span>
                </div>
                <p className="text-sm text-muted-foreground font-medium">{c.best_job}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="space-y-1 text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1"><Mail className="h-3 w-3" /> {c.email}</div>
                    <div className="flex items-center gap-1"><Phone className="h-3 w-3" /> {c.phone_number}</div>
                  </div>
                  {c.latest_call_status && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-green-600 bg-green-50 px-2 py-1 rounded">
                      {c.latest_call_status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2">
            {selectedCandidate ? (
              <div className="glass p-8 rounded-3xl border border-white/60 shadow-lg space-y-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-bold">{selectedCandidate.full_name}</h2>
                    <p className="text-lg text-muted-foreground mt-1">{selectedCandidate.best_job}</p>
                    <div className="flex gap-4 mt-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail className="h-4 w-4" /> {selectedCandidate.email}</span>
                      <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {selectedCandidate.phone_number}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <div className="text-4xl font-black text-primary">{selectedCandidate.matching_score}%</div>
                    <div className="flex gap-2">
                      <a
                        href={selectedCandidate.resume_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-white text-sm font-semibold hover:bg-gray-50 transition"
                      >
                        <FileText className="h-4 w-4" /> View Resume
                      </a>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCall(selectedCandidate);
                        }}
                        disabled={callingId === selectedCandidate.id}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white text-sm font-bold hover:bg-green-700 transition shadow-md disabled:opacity-50"
                      >
                        {callingId === selectedCandidate.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <PhoneCall className="h-4 w-4" />
                        )}
                        Call Candidate
                      </button>
                    </div>
                  </div>
                </div>

                {selectedCandidate.analysis && (
                  <div className="space-y-6 pt-6 border-t border-border/50">
                    <div>
                      <h3 className="text-lg font-bold flex items-center gap-2 mb-3">
                        <FileText className="h-5 w-5 text-primary" /> AI Analysis Report
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed italic bg-white/50 p-4 rounded-xl border border-border/50">
                        "{selectedCandidate.analysis.reasoning}"
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="rounded-2xl border border-border/60 bg-white/60 p-5">
                        <h4 className="text-sm font-bold flex items-center gap-2 mb-3">
                          <CheckCircle className="h-4 w-4 text-green-600" /> Strengths
                        </h4>
                        <ul className="space-y-2">
                          {selectedCandidate.analysis.strengths?.map((s: string, i: number) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-green-500 mt-0.5">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-2xl border border-border/60 bg-white/60 p-5">
                        <h4 className="text-sm font-bold flex items-center gap-2 mb-3">
                          <XCircle className="h-4 w-4 text-red-600" /> Weaknesses
                        </h4>
                        <ul className="space-y-2">
                          {selectedCandidate.analysis.weaknesses?.map((w: string, i: number) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-red-500 mt-0.5">•</span> {w}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass h-full min-h-[400px] rounded-3xl border border-white/60 flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
                <FileText className="h-12 w-12 mb-4 opacity-20" />
                <p className="font-medium">Select a candidate to view their analysis report</p>
                <p className="text-sm mt-1">You can view their resume, AI screening details, and initiate an interview call.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}