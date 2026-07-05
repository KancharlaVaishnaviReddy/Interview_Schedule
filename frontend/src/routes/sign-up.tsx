import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { Logo } from "@/components/Logo";
import SignUpForm from "@/components/SignUpForm"; // Import the new SignUpForm

export const Route = createFileRoute("/sign-up")({
  head: () => ({
    meta: [
      { title: "Create account — Lumina Hire" },
      { name: "description", content: "Start hiring on autopilot with Lumina Hire." },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  return (
    <div className="ambient-bg relative min-h-screen flex items-center justify-center px-4 py-12">
      <div className="absolute top-6 left-6"><Link to="/"><Logo /></Link></div>
      <div className="grid w-full max-w-5xl grid-cols-1 gap-8 lg:grid-cols-[1fr_1.05fr] items-center">
        <motion.div
          initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="hidden lg:block px-2"
        >
          <h2 className="text-3xl font-bold tracking-tight leading-tight">
            Hire without the hassle.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Your AI recruiter sources, screens, calls, and schedules — so your team only meets the best.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "AI voice screening on autopilot",
              "Auto-ranked shortlists, ready to review",
              "Zero-touch interview scheduling",
              "Full audit trail for every decision",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full bg-primary/10 text-primary">
                  <Check className="h-3 w-3" />
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="glass-strong w-full rounded-3xl border border-white/60 p-8 shadow-soft"
        >
          <div className="mb-6 text-center lg:text-left">
            <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Start hiring on autopilot with Lumina Hire.</p>
          </div>

          {/* Use the new SignUpForm component */}
          <SignUpForm />

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/sign-in" className="font-semibold text-primary hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
