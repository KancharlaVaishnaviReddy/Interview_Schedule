import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import SignInForm from "@/components/SignInForm"; // Import the new SignInForm

export const Route = createFileRoute("/sign-in")({
  head: () => ({
    meta: [
      { title: "Sign in — Lumina Hire" },
      { name: "description", content: "Sign in to your Lumina Hire workspace." },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  return (
    <div className="ambient-bg relative min-h-screen flex items-center justify-center px-4 py-12">
      <div className="absolute top-6 left-6"><Link to="/">Logo</Link></div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-strong w-full max-w-md rounded-3xl border border-white/60 p-8 shadow-soft"
      >
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Sign in to your Lumina Hire workspace</p>
        </div>

        {/* Use the new SignInForm component */}
        <SignInForm />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to Lumina Hire?{" "}
          <Link to="/sign-up" className="font-semibold text-primary hover:underline">Create an account</Link>
        </p>
      </motion.div>
    </div>
  );
}
