import { createFileRoute } from "@tanstack/react-router";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { Check } from "lucide-react";
import { requireAuth } from "@/lib/route-guard";

export const Route = createFileRoute("/routes")({
  head: () => ({ meta: [{ title: "Route Recommendations · SmartPath Rwanda" }] }),
  beforeLoad: () => requireAuth(),
  component: RoutesPage,
});

const options = [
  { label: "Fastest", time: "14m", distance: "6.4 km", co2: "1.1 kg", via: "KN 5 Rd → KG 11 Ave", segments: [70, 20, 10], best: true },
  { label: "Shortest", time: "19m", distance: "5.2 km", co2: "0.9 kg", via: "KG 11 Ave → Remera", segments: [40, 20, 40], best: false },
  { label: "Eco", time: "22m", distance: "7.1 km", co2: "0.8 kg", via: "Kimihurura bypass", segments: [80, 15, 5], best: false },
  { label: "Scenic", time: "26m", distance: "8.0 km", co2: "1.2 kg", via: "Nyarutarama → KG 9 Ave", segments: [90, 5, 5], best: false },
];

function RoutesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <AiStrip />
      <main className="p-6 max-w-[1400px] mx-auto">
        <div className="mb-8">
          <div className="text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-1">Compare</div>
          <h1 className="text-3xl font-extrabold tracking-tight">Route recommendations</h1>
          <p className="text-muted-foreground mt-2">Kigali Heights → Kigali Int. Airport</p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
          {options.map((o) => (
            <div
              key={o.label}
              className={`p-6 rounded-2xl bg-card border transition-all hover:-translate-y-1 ${
                o.best ? "border-brand-blue ring-2 ring-brand-blue/30 shadow-xl" : "border-border"
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <span className={`text-xs font-bold uppercase ${o.best ? "text-brand-blue" : ""}`}>{o.label}</span>
                {o.best && (
                  <span className="text-[10px] font-bold uppercase bg-brand-blue text-white px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Check className="size-3" /> Recommended
                  </span>
                )}
              </div>
              <div className="font-mono text-4xl font-bold mb-1">{o.time}</div>
              <div className="text-xs text-muted-foreground mb-5">{o.via}</div>

              <div className="flex h-2 rounded-full overflow-hidden mb-4">
                <div className="bg-traffic-green" style={{ width: `${o.segments[0]}%` }} />
                <div className="bg-traffic-yellow" style={{ width: `${o.segments[1]}%` }} />
                <div className="bg-traffic-red" style={{ width: `${o.segments[2]}%` }} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground font-bold">Distance</div>
                  <div className="font-mono font-bold">{o.distance}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground font-bold">CO₂</div>
                  <div className="font-mono font-bold">{o.co2}</div>
                </div>
              </div>

              <button className={`mt-5 w-full py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                o.best ? "bg-brand-blue text-white" : "bg-secondary hover:bg-border"
              }`}>
                Select Route
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}