import { createFileRoute } from "@tanstack/react-router";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { requireAuth } from "@/lib/route-guard";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [{ title: "Traffic Analytics · SmartPath Rwanda" }] }),
  beforeLoad: () => requireAuth(),
  component: AnalyticsPage,
});

const hourly = [12, 18, 28, 42, 55, 48, 38, 32, 45, 62, 78, 88, 76, 60, 52, 48, 64, 90, 95, 72, 55, 40, 28, 18];
const max = Math.max(...hourly);

const hotspots = [
  { name: "Nyabugogo Junction", avg: "32 km/h", trend: "-12%", tone: "red" },
  { name: "Kimironko Market", avg: "28 km/h", trend: "-8%", tone: "yellow" },
  { name: "Kacyiru Axis", avg: "46 km/h", trend: "+4%", tone: "green" },
  { name: "Remera Junction", avg: "22 km/h", trend: "-18%", tone: "red" },
  { name: "Kicukiro Centre", avg: "38 km/h", trend: "+2%", tone: "green" },
];

function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <AiStrip />
      <main className="p-6 max-w-[1400px] mx-auto">
        <div className="mb-8">
          <div className="text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-1">Analytics</div>
          <h1 className="text-3xl font-extrabold tracking-tight">Traffic intelligence</h1>
        </div>

        <div className="grid md:grid-cols-4 gap-5 mb-6">
          <Stat label="Active vehicles" value="1,482" trend="+12%" />
          <Stat label="Avg speed (CBD)" value="24 km/h" trend="-8%" negative />
          <Stat label="AI accuracy" value="98.4%" trend="+0.4%" />
          <Stat label="Incidents today" value="37" trend="-22%" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-2xl bg-card border border-border">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-sm font-bold uppercase tracking-tight">Congestion by hour</h2>
              <span className="text-[10px] font-mono uppercase text-muted-foreground">Today · Kigali CBD</span>
            </div>
            <div className="flex items-end gap-1 h-56">
              {hourly.map((v, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-t-sm transition-all ${
                    v > 80 ? "bg-traffic-red" : v > 50 ? "bg-traffic-yellow" : "bg-traffic-green"
                  }`}
                  style={{ height: `${(v / max) * 100}%` }}
                />
              ))}
            </div>
            <div className="flex justify-between mt-3 text-[10px] font-mono text-muted-foreground uppercase">
              <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <h2 className="text-sm font-bold uppercase tracking-tight mb-5">Top hotspots</h2>
            <div className="space-y-4">
              {hotspots.map((h) => (
                <div key={h.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`size-2 rounded-full ${
                      h.tone === "red" ? "bg-traffic-red" : h.tone === "yellow" ? "bg-traffic-yellow" : "bg-traffic-green"
                    }`} />
                    <div>
                      <div className="text-xs font-bold">{h.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{h.avg}</div>
                    </div>
                  </div>
                  <div className={`text-xs font-mono font-bold ${
                    h.trend.startsWith("-") ? "text-traffic-red" : "text-traffic-green"
                  }`}>
                    {h.trend}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 p-6 rounded-2xl bg-slate-900 text-white">
          <div className="text-[11px] font-bold uppercase tracking-widest text-brand-orange mb-2">AI Forecast</div>
          <p className="text-lg leading-relaxed max-w-3xl">
            Tomorrow's evening rush will peak <span className="font-mono font-bold">22% higher</span> than today around Nyabugogo.
            Recommend opening the alternate KG 9 Ave corridor between 17:00 and 18:30.
          </p>
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, trend, negative }: { label: string; value: string; trend: string; negative?: boolean }) {
  return (
    <div className="p-5 rounded-2xl bg-card border border-border">
      <div className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-2">{label}</div>
      <div className="text-3xl font-extrabold font-mono">{value}</div>
      <div className={`text-xs mt-1 font-mono ${negative ? "text-traffic-red" : "text-traffic-green"}`}>{trend}</div>
    </div>
  );
}