import { Link, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Moon, Sun, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { NotificationsBell } from "@/components/notifications-bell";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/map", label: "Live Map" },
  { to: "/routes", label: "Routes" },
  { to: "/analytics", label: "Analytics" },
  { to: "/admin", label: "Admin" },
];

export function SiteNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [dark, setDark] = useState(false);
  const { user, profile, isAdmin, signOut } = useAuth();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <nav className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur-md">
      <div className="flex items-center gap-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-brand-blue flex items-center justify-center relative">
            <div className="size-3 rounded-full bg-white animate-pulse-soft" />
          </div>
          <span className="text-lg font-extrabold tracking-tight uppercase">
            SmartPath<span className="text-brand-blue">RW</span>
          </span>
        </Link>
        <div className="hidden md:flex gap-6 text-sm font-medium text-muted-foreground">
          {links
            .filter((l) => l.to !== "/admin" || isAdmin)
            .map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={
                pathname === l.to
                  ? "text-foreground"
                  : "hover:text-foreground transition-colors"
              }
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {user && <NotificationsBell />}
        <div className="hidden sm:flex px-3 py-1 rounded-full bg-traffic-green/10 text-traffic-green text-[11px] font-bold uppercase tracking-wider ring-1 ring-traffic-green/20">
          <span className="size-1.5 rounded-full bg-traffic-green mr-2 self-center animate-pulse-soft" />
          System: Optimal
        </div>
        <button
          aria-label="Toggle theme"
          onClick={() => setDark((d) => !d)}
          className="size-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition"
        >
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
        {user ? (
          <div className="hidden sm:flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-full bg-secondary text-xs font-bold">
              {profile?.name || user.email}
            </div>
            <button
              onClick={signOut}
              aria-label="Sign out"
              className="size-9 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="hidden sm:inline-flex h-9 items-center px-4 rounded-full bg-foreground text-background text-xs font-bold uppercase tracking-wider hover:opacity-90"
          >
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}

export function AiStrip() {
  const items = [
    { tone: "orange", text: "AI Forecast: Heavy Congestion near Nyabugogo expected at 17:30" },
    { tone: "muted", text: "Kimironko Road clear for next 45 mins" },
    { tone: "orange", text: "Rerouting algorithm optimized for evening rain" },
    { tone: "muted", text: "KN 3 Rd: average velocity stable" },
    { tone: "orange", text: "Departure window suggestion: 16:10 saves 12 min" },
  ];
  const doubled = [...items, ...items];
  return (
    <div className="bg-slate-900 dark:bg-black text-white overflow-hidden whitespace-nowrap py-2 border-b border-white/5">
      <div className="flex w-max animate-marquee gap-12 text-[10px] font-mono tracking-widest uppercase px-6">
        {doubled.map((i, idx) => (
          <span key={idx} className="flex items-center gap-2">
            <span
              className={`size-1.5 rounded-full ${
                i.tone === "orange" ? "bg-brand-orange" : "bg-slate-600"
              }`}
            />
            <span className={i.tone === "muted" ? "text-slate-400" : "text-white"}>
              {i.text}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border p-12">
      <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between gap-12">
        <div className="max-w-xs">
          <div className="text-lg font-extrabold tracking-tight uppercase mb-4">
            SmartPath<span className="text-brand-blue">RW</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed italic">
            Engineering the pulse of Kigali. Real-time traffic intelligence for Rwanda's modern infrastructure.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
          <FooterCol title="Product" items={["Route Engine", "AI Predictions", "Driver SDK"]} />
          <FooterCol title="Admin" items={["City Planning", "Traffic API", "Incident Logs"]} />
          <FooterCol title="Legal" items={["Privacy Policy", "Data Source", "Ethics"]} />
        </div>
      </div>
      <div className="max-w-[1600px] mx-auto mt-12 pt-8 border-t border-border flex justify-between items-center">
        <div className="text-[10px] font-mono text-muted-foreground uppercase">
          © 2026 SmartPath Rwanda · Operational Intelligence
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="space-y-4">
      <h4 className="text-[11px] font-bold uppercase tracking-widest">{title}</h4>
      <div className="flex flex-col gap-2 text-sm text-muted-foreground">
        {items.map((i) => (
          <a key={i} href="#" className="hover:text-foreground transition-colors">
            {i}
          </a>
        ))}
      </div>
    </div>
  );
}