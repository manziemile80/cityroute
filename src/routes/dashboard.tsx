import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { TrafficMap } from "@/components/traffic-map";
import { Mic, Search, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Driver Dashboard · SmartPath Rwanda" }] }),
  component: Dashboard,
});

const routes = [
  { kind: "Fastest", time: "14m", via: "Via KN 5 Rd · No major delays · Fuel +12%", bars: [["green", "flex-1"], ["yellow", "w-8"], ["green", "w-4"]] as const, selected: true },
  { kind: "Shortest", time: "19m", via: "Via KG 11 Ave · Heavy traffic at Remera junction", bars: [["green", "flex-1"], ["red", "w-12"], ["green", "w-6"]] as const, selected: false },
  { kind: "Scenic", time: "26m", via: "Via Kimihurura bypass · Smooth flow, longer distance", bars: [["green", "flex-1"], ["green", "w-10"], ["yellow", "w-4"]] as const, selected: false },
];

function Dashboard() {
  const [selected, setSelected] = useState(0);
  const [voice, setVoice] = useState(true);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <AiStrip />

      <main className="p-4 md:p-6 max-w-[1600px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: navigation controls */}
          <aside className="lg:col-span-3 space-y-6 animate-slide-up">
            <div className="p-5 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm border border-border">
              <h2 className="text-sm font-bold uppercase tracking-tight mb-4">Navigation</h2>
              <div className="space-y-3">
                <InputRow color="bg-slate-300" defaultValue="Kigali Heights" placeholder="Starting point..." />
                <InputRow color="bg-brand-orange" defaultValue="Kigali Int. Airport" placeholder="Destination..." />
              </div>
              <div className="relative mt-3">
                <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                <input
                  placeholder="Search place in Kigali..."
                  className="w-full pl-9 pr-4 py-2 text-sm bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                Suggested Routes
              </h3>
              {routes.map((r, i) => (
                <button
                  key={r.kind}
                  onClick={() => setSelected(i)}
                  className={`w-full text-left p-4 rounded-xl bg-card transition-all ${
                    selected === i
                      ? "ring-2 ring-brand-blue shadow-lg"
                      : "ring-1 ring-black/5 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-xs font-bold uppercase ${selected === i ? "text-brand-blue" : ""}`}>
                      {r.kind}
                    </span>
                    <span className="font-mono text-lg font-bold">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-3 h-1.5">
                    {r.bars.map(([tone, width], idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full ${width} ${
                          tone === "green" ? "bg-traffic-green" : tone === "yellow" ? "bg-traffic-yellow" : "bg-traffic-red"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-[11px] text-muted-foreground leading-relaxed">{r.via}</div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setVoice((v) => !v)}
              className="w-full p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between hover:brightness-110 transition"
            >
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Mic className="size-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">Voice Assistant</div>
                  <div className="text-[10px] text-white/50">{voice ? "Connected" : "Off"}</div>
                </div>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition ${voice ? "bg-brand-blue" : "bg-white/10"}`}>
                <div className={`absolute top-0.5 size-4 bg-white rounded-full transition-all ${voice ? "right-0.5" : "left-0.5"}`} />
              </div>
            </button>
          </aside>

          {/* Center: map */}
          <div className="lg:col-span-6 animate-slide-up [animation-delay:100ms]">
            <div className="h-[640px]">
              <TrafficMap />
            </div>
          </div>

          {/* Right: AI + alerts */}
          <aside className="lg:col-span-3 space-y-6 animate-slide-up [animation-delay:200ms]">
            <div className="p-5 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm border border-border">
              <h3 className="text-sm font-bold uppercase tracking-tight mb-4">Predictive Trends</h3>
              <div className="flex items-end gap-1 h-20">
                {[8, 12, 16, 20, 14, 10].map((h, i) => (
                  <div
                    key={i}
                    className={`w-full rounded-t-sm transition-all ${i === 3 ? "bg-brand-blue" : "bg-secondary"}`}
                    style={{ height: `${h * 4}px` }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-3 text-[10px] font-mono text-muted-foreground uppercase">
                <span>08:00</span>
                <span className="text-brand-blue">Now</span>
                <span>18:00</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground mt-4">
                Traffic volume is peaking 15% higher than average Tuesday patterns. SmartPath recommends leaving before{" "}
                <span className="text-foreground font-bold">16:45</span>.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-secondary border border-border">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Recent Alerts</h3>
              <div className="space-y-4">
                <Alert tone="red" title="Road Closure: KN 3 Rd" body="Emergency repair works. Reopening in 2h." />
                <Alert tone="yellow" title="Event Alert: Kigali Arena" body="Increased pedestrian traffic expected." />
                <Alert tone="red" title="Accident: KG 11 Ave" body="Minor collision, lane blocked." />
              </div>
            </div>

            <button className="w-full py-4 bg-brand-blue text-white rounded-2xl font-bold text-sm shadow-xl shadow-brand-blue/20 hover:brightness-110 transition flex items-center justify-center gap-2">
              Start Navigation <ArrowRight className="size-4" />
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}

function InputRow({ color, defaultValue, placeholder }: { color: string; defaultValue?: string; placeholder: string }) {
  return (
    <div className="relative">
      <div className={`absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full ${color}`} />
      <input
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full pl-8 pr-4 py-2 text-sm bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
      />
    </div>
  );
}

function Alert({ tone, title, body }: { tone: "red" | "yellow"; title: string; body: string }) {
  return (
    <div className="flex gap-3">
      <div
        className={`size-2 mt-1.5 rounded-full ${
          tone === "red" ? "bg-traffic-red animate-pulse-soft" : "bg-traffic-yellow"
        }`}
      />
      <div>
        <div className="text-xs font-bold">{title}</div>
        <div className="text-[10px] text-muted-foreground">{body}</div>
      </div>
    </div>
  );
}