import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site-nav";
import { useState } from "react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in · SmartPath Rwanda" }] }),
  component: LoginPage,
});

function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <main className="grid lg:grid-cols-2 min-h-[calc(100vh-64px)]">
        <div className="hidden lg:flex flex-col justify-between p-12 bg-slate-900 text-white relative overflow-hidden">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-brand-orange mb-3">SmartPath Rwanda</div>
            <h2 className="text-4xl font-extrabold tracking-tight max-w-md leading-tight">
              Move through Kigali like the city is moving with you.
            </h2>
          </div>
          <p className="text-sm text-white/60 italic max-w-sm relative z-10">
            "I haven't been late in three months." — Patrick K., Kigali driver
          </p>
          <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-brand-blue/30 blur-3xl" />
        </div>

        <div className="flex items-center justify-center p-8">
          <div className="w-full max-w-sm animate-slide-up">
            <div className="text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-2">
              {mode === "login" ? "Welcome back" : "Get started"}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-8">
              {mode === "login" ? "Sign in to SmartPath" : "Create your account"}
            </h1>

            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              {mode === "register" && <Field label="Full name" type="text" placeholder="Patrick Kayitare" />}
              <Field label="Email" type="email" placeholder="you@kigali.rw" />
              <Field label="Password" type="password" placeholder="••••••••" />
              <button className="w-full mt-2 h-11 rounded-xl bg-brand-blue text-white font-bold text-sm hover:brightness-110 transition shadow-lg shadow-brand-blue/20">
                {mode === "login" ? "Sign in" : "Create account"}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
              <div className="flex-1 h-px bg-border" /> or <div className="flex-1 h-px bg-border" />
            </div>

            <button className="w-full h-11 rounded-xl border border-border font-bold text-sm hover:bg-secondary transition">
              Continue with Google
            </button>

            <p className="mt-6 text-xs text-center text-muted-foreground">
              {mode === "login" ? "New here? " : "Already have an account? "}
              <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="text-brand-blue font-bold hover:underline">
                {mode === "login" ? "Create an account" : "Sign in"}
              </button>
            </p>
            <p className="mt-4 text-xs text-center">
              <Link to="/" className="text-muted-foreground hover:text-foreground">← Back to home</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({ label, type, placeholder }: { label: string; type: string; placeholder: string }) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="mt-1.5 w-full h-11 px-4 text-sm bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
      />
    </label>
  );
}