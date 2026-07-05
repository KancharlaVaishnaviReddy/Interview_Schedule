import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, type ReactNode } from "react";
import { Upload, CheckCircle, XCircle, Loader2, FileText, Trophy } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export const Route = createFileRoute("/app/resume-screening")({
  component: ResumeScreeningPage,
});

function ResumeScreeningPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const fetchJobs = async () => {
    try {
      const session = JSON.parse(localStorage.getItem("session") || "{}");
      const response = await fetch("http://localhost:8000/jobs", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      } );
      const data = await response.json();
      if (response.ok) {
        setJobs(data.data || []);
      }
    } catch (err) {
      toast.error("Failed to load jobs");
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error("Please upload at least one resume PDF");
      return;
    }

    if (jobs.length === 0) {
      toast.error("Please upload at least one JD before screening resumes");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    try {
      const session = JSON.parse(localStorage.getItem("session") || "{}");
      const response = await fetch("http://localhost:8000/resumes/screen-all", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: formData,
      } );
      const data = await response.json();
      if (response.ok) {
        setResults(data.results || []);
        toast.success("AI screening complete");
      } else {
        toast.error(data.detail || "Screening failed");
      }
    } catch (err) {
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">AI Resume Screening</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Upload one or many resumes. Each PDF is screened against every active JD and matched to the best role.
        </p>
      </div>

      <div className="glass p-8 rounded-3xl border border-white/60 shadow-soft space-y-6">
        <div className="grid sm:grid-cols-3 gap-3">
          <Metric label="Active JDs" value={jobs.length} />
          <Metric label="Resumes selected" value={files.length} />
          <Metric label="Comparisons per resume" value={jobs.length} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Upload resume PDFs</label>
          <div className="border-2 border-dashed border-primary/20 rounded-2xl p-10 text-center hover:bg-primary/5 transition cursor-pointer relative">
            <input
              type="file"
              accept=".pdf"
              multiple
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            <Upload className="h-10 w-10 mx-auto text-primary/60 mb-4" />
            <p className="font-medium text-sm">
              {files.length > 0 ? `${files.length} resume${files.length > 1 ? "s" : ""} selected` : "Click to upload one or multiple PDF resumes"}
            </p>
          </div>
        </div>

        <button
          onClick={handleUpload}
          disabled={loading || files.length === 0 || jobs.length === 0}
          className="w-full btn-primary-gradient py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Screen Against All JDs"}
        </button>
      </div>

      {results.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {results.map((item, index) => (
            <div key={index} className="glass p-6 rounded-3xl border border-white/60 shadow-lg">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold mt-1">{item.candidate_name}</h2>
                  <p className="text-sm text-muted-foreground">Best Match: {item.best_job}</p>
                </div>
                <div className="text-4xl font-black text-primary">{item.score}%</div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-2"><FileText className="h-4 w-4" /> AI Analysis</h3>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed italic">"{item.analysis?.reasoning}"</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <SignalList title="Strengths" icon={<CheckCircle className="h-4 w-4 text-green-600" />} items={item.analysis?.strengths || []} />
                  <SignalList title="Weaknesses" icon={<XCircle className="h-4 w-4 text-red-600" />} items={item.analysis?.weaknesses || []} />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border/60 bg-white/60 p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </div>
  );
}

function SignalList({ title, icon, items }: { title: string; icon: ReactNode; items: string[] }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-white/60 p-4">
      <h3 className="text-sm font-bold flex items-center gap-2">{icon}{title}</h3>
      <div className="mt-2 space-y-1.5">
        {items.length > 0 ? items.map((item, idx) => (
          <div key={idx} className="text-xs text-muted-foreground leading-relaxed">• {item}</div>
        )) : (
          <div className="text-xs text-muted-foreground">No notes returned.</div>
        )}
      </div>
    </div>
  );
}