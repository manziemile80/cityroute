import { createFileRoute } from "@tanstack/react-router";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { TrafficMap } from "@/components/traffic-map";
import { requireAuth } from "@/lib/route-guard";

export const Route = createFileRoute("/map")({
  head: () => ({ meta: [{ title: "Live Traffic Map · SmartPath Rwanda" }] }),
  beforeLoad: () => requireAuth(),
  component: MapPage,
});

function MapPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteNav />
      <AiStrip />
      <main className="flex-1 p-4 md:p-6 max-w-[1600px] w-full mx-auto">
        <div className="flex items-end justify-between mb-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-brand-blue mb-1">Live Map</div>
            <h1 className="text-2xl font-extrabold tracking-tight">Kigali traffic network</h1>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            Updated 3s ago
          </div>
        </div>
        <div className="h-[calc(100vh-220px)] min-h-[520px]">
          <TrafficMap />
        </div>
      </main>
    </div>
  );
}