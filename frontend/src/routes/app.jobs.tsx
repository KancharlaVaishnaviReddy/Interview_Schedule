import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Search, Plus, MapPin, Briefcase, Upload, Loader2, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { fetchJobs, createJob, uploadJdPdf, updateJob, deleteJob } from "../api";

export const Route = createFileRoute("/app/jobs")({
  component: JobsPage,
});

type JobForm = {
  title: string;
  description: string;
  matching_threshold: number;
};

const emptyForm: JobForm = {
  title: "",
  description: "",
  matching_threshold: 70,
};

function JobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [createMode, setCreateMode] = useState<"text" | "pdf">("text");
  const [form, setForm] = useState<JobForm>(emptyForm);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const result = await fetchJobs();
      const nextJobs = result || [];
      setJobs(nextJobs);
      if (nextJobs.length > 0 && (!selected || !nextJobs.some((j: any) => j.id === selected))) {
        setSelected(nextJobs[0].id);
      }
      if (nextJobs.length === 0) {
        setSelected(null);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch jobs");
      if (err.message === "No session found" || err.message.includes("Unauthorized")) {
        // Fix: Use 'as any' to bypass strict TanStack Router type checking
        navigate({ to: "/sign-in" as any });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const openCreateModal = () => {
    setModalMode("create");
    setCreateMode("text");
    setForm(emptyForm);
    setJdFile(null);
  };

  const openEditModal = () => {
    if (!job) return;
    setModalMode("edit");
    setCreateMode("text");
    setForm({
      title: job.title || "",
      description: job.description || "",
      matching_threshold: job.matching_threshold || 70,
    });
    setJdFile(null);
  };

  const closeModal = () => {
    if (saving) return;
    setModalMode(null);
    setForm(emptyForm);
    setJdFile(null);
  };

  const handleSubmitTextJob = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Please add both title and job description");
      return;
    }

    setSaving(true);
    try {
      if (modalMode === "edit" && job) {
        await updateJob(job.id, form);
        toast.success("JD updated");
      } else {
        await createJob(form);
        toast.success("Job created");
      }
      await loadJobs();
      closeModal();
    } catch (err: any) {
      toast.error(err.message || "Failed to save JD");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadJd = async (event: FormEvent) => {
    event.preventDefault();
    if (!jdFile) {
      toast.error("Please choose a JD PDF first");
      return;
    }

    setSaving(true);
    try {
      await uploadJdPdf(jdFile);
      toast.success("JD prepared from PDF");
      await loadJobs();
      closeModal();
    } catch (err: any) {
      toast.error(err.message || "Failed to upload JD PDF");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async () => {
    if (!job || deleting) return;
    const ok = window.confirm(`Delete "${job.title}"? This will remove the JD from screening.`);
    if (!ok) return;

    setDeleting(true);
    try {
      await deleteJob(job.id);
      toast.success("JD deleted");
      const next = jobs.filter((j) => j.id !== job.id);
      setJobs(next);
      setSelected(next[0]?.id || null);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete JD");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = jobs.filter((j) => j.title.toLowerCase().includes(q.toLowerCase()));
  const job = jobs.find((j) => j.id === selected);

  if (loading && jobs.length === 0) {
    return <div className="p-10 text-center">Loading jobs...</div>;
  }

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.03em]">Jobs</h1>
          <p className="text-muted-foreground mt-1 text-sm">{jobs.length} roles active</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold">
          <Plus className="h-4 w-4" /> New job
        </button>
      </div>

      <div className="grid lg:grid-cols-[340px_minmax(0,1fr)] gap-5">
        <div className="glass rounded-2xl border border-white/70 p-4 shadow-soft">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jobs" className="w-full rounded-lg border border-border bg-white/60 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40" />
          </div>
          <div className="space-y-1.5 max-h-[660px] overflow-auto">
            {filtered.map((j) => (
              <button key={j.id} onClick={() => setSelected(j.id)} className={`w-full text-left rounded-xl border p-3 transition ${selected === j.id ? "border-primary/40 bg-primary/5" : "border-transparent hover:bg-accent"}`}>
                <div className="font-semibold text-sm">{j.title}</div>
                <div className="text-xs text-muted-foreground mt-1 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1"><Briefcase className="h-3 w-3" />HR Department</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />Remote</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl border border-white/70 p-7 shadow-soft space-y-6 min-h-[720px]">
          {job ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{job.title}</h2>
                  <div className="text-sm text-muted-foreground mt-1">HR Department - Remote - Full-time</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={openEditModal} className="inline-flex items-center gap-2 rounded-lg border border-border bg-white/60 px-3 py-2 text-xs font-bold hover:bg-accent">
                    <Pencil className="h-4 w-4" /> Edit
                  </button>
                  <button onClick={handleDeleteJob} disabled={deleting} className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50">
                    {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete
                  </button>
                </div>
              </div>
              <div className="mt-5 min-h-[500px] rounded-xl border border-border/60 bg-white/60 p-5">
                <p className="text-sm text-muted-foreground leading-7 whitespace-pre-wrap">{job.description}</p>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { l: "Applicants", v: "0" },
                  { l: "Shortlisted", v: "0" },
                  { l: "Threshold", v: `${job.matching_threshold}%` },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl border border-border/60 p-4 bg-white/60">
                    <div className="text-xs text-muted-foreground">{s.l}</div>
                    <div className="text-2xl font-bold mt-1">{s.v}</div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[400px] flex items-center justify-center text-muted-foreground">Select a job to view details</div>
          )}
        </div>
      </div>

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-3xl rounded-2xl border border-white/70 bg-background p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">{modalMode === "edit" ? "Edit JD" : "New job"}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {modalMode === "edit" ? "Update the JD text and matching threshold." : "Create from typed JD text or upload a PDF."}
                </p>
              </div>
              <button onClick={closeModal} className="rounded-lg p-2 hover:bg-accent" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalMode === "create" && (
              <div className="mt-5 inline-flex rounded-xl border border-border bg-white/60 p-1">
                <button onClick={() => setCreateMode("text")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${createMode === "text" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                  Type JD
                </button>
                <button onClick={() => setCreateMode("pdf")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${createMode === "pdf" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                  Upload PDF
                </button>
              </div>
            )}

            {(modalMode === "edit" || createMode === "text") ? (
              <form onSubmit={handleSubmitTextJob} className="mt-5 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Job title</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))}
                    className="w-full rounded-xl border border-border bg-white/60 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                    placeholder="Senior Frontend Engineer"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Job description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))}
                    className="min-h-[260px] w-full resize-y rounded-xl border border-border bg-white/60 px-3 py-2.5 text-sm leading-6 focus:outline-none focus:ring-2 focus:ring-ring/40"
                    placeholder="Paste the JD, responsibilities, requirements, and nice-to-haves..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Matching threshold</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.matching_threshold}
                    onChange={(e) => setForm((current) => ({ ...current, matching_threshold: Number(e.target.value) }))}
                    className="w-36 rounded-xl border border-border bg-white/60 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={closeModal} className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-accent">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50">
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    {modalMode === "edit" ? "Save changes" : "Create job"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleUploadJd} className="mt-5 space-y-4">
                <label className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/25 bg-white/50 px-6 py-10 text-center hover:bg-primary/5">
                  <input
                    type="file"
                    accept=".pdf"
                    className="sr-only"
                    onChange={(e) => setJdFile(e.target.files?.[0] || null)}
                  />
                  <Upload className="h-10 w-10 text-primary/70" />
                  <div className="mt-4 text-sm font-semibold">{jdFile ? jdFile.name : "Choose JD PDF"}</div>
                  <div className="mt-1 text-xs text-muted-foreground">The AI will extract and prepare the job description automatically.</div>
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={closeModal} className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-accent">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50">
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Upload JD
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
