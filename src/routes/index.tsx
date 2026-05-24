import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { SiteNav, AiStrip, SiteFooter } from "@/components/site-nav";
import { TrafficMap } from "@/components/traffic-map";
import kigaliMap from "@/assets/kigali-map.jpg";
import { ArrowRight, Brain, Navigation2, Radio, Volume2, MapPin, Zap } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <AiStrip />

      {/* Hero */}
      <section className="px-6 pt-16 pb-12 max-w-[1600px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 animate-slide-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-6">
              <span className="size-1.5 rounded-full bg-traffic-green animate-pulse-soft" />
              Live in Kigali · 1,482 vehicles tracked
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.02] text-balance">
              The pulse of Kigali,<br />
              <span className="text-brand-blue">routed in real time.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              SmartPath Rwanda fuses live traffic, GPS, and predictive AI to give every driver the fastest, safest route — before congestion even forms.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="h-12 px-6 inline-flex items-center gap-2 rounded-full bg-brand-blue text-white font-bold text-sm shadow-xl shadow-brand-blue/20 hover:brightness-110 transition"
              >
                Open Driver Dashboard <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/map"
                className="h-12 px-6 inline-flex items-center gap-2 rounded-full border border-border font-bold text-sm hover:bg-secondary transition"
              >
                View Live Map
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              <HeroStat value="98.4%" label="AI accuracy" />
              <HeroStat value="−24%" label="Avg delay" />
              <HeroStat value="24/7" label="Coverage" />
            </div>
          </div>

          <div className="lg:col-span-6 animate-slide-up [animation-delay:120ms]">
            <div className="relative rounded-3xl overflow-hidden ring-1 ring-black/5 shadow-2xl">
              <img
                src={kigaliMap}
                alt="Stylized live traffic map of Kigali with green, yellow and red road conditions"
                width={1600}
                height={1024}
                className="w-full h-auto"
              />
              <div className="absolute top-6 left-6 bg-card/95 backdrop-blur px-4 py-3 rounded-xl border border-border shadow-lg">
                <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Next move</div>
                <div className="font-mono text-sm">Turn right on KG 11 Ave · 320m</div>
              </div>
              <div className="absolute bottom-6 right-6 bg-slate-900 text-white px-4 py-3 rounded-xl flex items-center gap-3 ring-1 ring-white/20">
                <Volume2 className="size-4 text-brand-blue" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-white/50">Voice nav</div>
                  <div className="text-xs font-mono">Active · Kinyarwanda</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="px-6 py-20 max-w-[1600px] mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="p-7 rounded-2xl bg-card border border-border hover:-translate-y-1 transition-transform"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className={`size-11 rounded-xl flex items-center justify-center mb-5 ${f.bg}`}>
                <f.icon className="size-5 text-white" />
              </div>
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live map preview */}
      <section className="px-6 py-12 max-w-[1600px] mx-auto">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-2">Live</div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Kigali, right now</h2>
          </div>
          <Link to="/map" className="text-sm font-bold text-brand-blue hover:underline">
            Open full map →
          </Link>
        </div>
        <div className="h-[520px]">
          <TrafficMap />
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-mono text-2xl font-bold">{value}</div>
      <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">{label}</div>
    </div>
  );
}

const features = [
  { title: "Real-time traffic", body: "Live road conditions for every artery in Kigali, color-coded green/yellow/red.", icon: Radio, bg: "bg-brand-blue" },
  { title: "AI rerouting", body: "Predicts congestion 60 minutes ahead and reroutes you before it builds.", icon: Brain, bg: "bg-brand-orange" },
  { title: "GPS live tracking", body: "Driver pin updates every second, with smooth animated paths.", icon: MapPin, bg: "bg-traffic-green" },
  { title: "Voice navigation", body: "Hands-free turn-by-turn in English, French, and Kinyarwanda.", icon: Volume2, bg: "bg-slate-900" },
  { title: "Compare routes", body: "See fastest, shortest, and scenic options side by side with ETA bars.", icon: Navigation2, bg: "bg-traffic-yellow" },
  { title: "Smart departure", body: "We tell you the best minute to leave so you hit zero traffic.", icon: Zap, bg: "bg-brand-blue" },
];
