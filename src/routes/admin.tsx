import { createFileRoute } from "@tanstack/react-router";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { TrafficMap } from "@/components/traffic-map";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Panel · SmartPath Rwanda" }] }),
  component: AdminPage,
});

const incidents = [
  { id: "INC-2841", type: "Road closure", road: "KN 3 Rd", status: "Active", agent: "T. Habimana", time: "12m ago" },
  { id: "INC-2840", type: "Accident", road: "KG 11 Ave", status: "Active", agent: "M. Uwase", time: "24m ago" },
  { id: "INC-2839", type: "Congestion", road: "Nyabugogo", status: "Monitoring", agent: "J. Mugisha", time: "41m ago" },
  { id: "INC-2838", type: "Event traffic", road: "Kigali Arena", status: "Resolved", agent: "A. Niyonsenga", time: "1h ago" },
  { id: "INC-2837", type: "Road works", road: "KG 9 Ave", status: "Active", agent: "D. Iradukunda", time: "2h ago" },
];

function AdminPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <AiStrip />
      <main className="p-6 max-w-[1600px] mx-auto">
        <div className="mb-8 flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-brand-orange mb-1">Admin Control</div>
            <h1 className="text-3xl font-extrabold tracking-tight">Operational command center</h1>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-traffic-green/10 text-traffic-green text-[11px] font-bold uppercase ring-1 ring-traffic-green/20">
            12 agents live
          </span>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[480px]">
            <TrafficMap />
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border">
            <h2 className="text-sm font-bold uppercase tracking-tight mb-5">System health</h2>
            <div className="space-y-5">
              <Bar label="Network ingestion" value={94} tone="green" />
              <Bar label="AI model latency" value={68} tone="yellow" />
              <Bar label="GPS coverage" value={99} tone="green" />
              <Bar label="Server load" value={42} tone="green" />
            </div>
          </div>
        </div>

        <div className="mt-6 p-6 rounded-2xl bg-card border border-border">
          <h2 className="text-sm font-bold uppercase tracking-tight mb-5">Active incidents</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-border">
                  <th className="text-left py-3 px-2 font-bold">ID</th>
                  <th className="text-left py-3 px-2 font-bold">Type</th>
                  <th className="text-left py-3 px-2 font-bold">Road</th>
                  <th className="text-left py-3 px-2 font-bold">Status</th>
                  <th className="text-left py-3 px-2 font-bold">Agent</th>
                  <th className="text-left py-3 px-2 font-bold">Updated</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((i) => (
                  <tr key={i.id} className="border-b border-border hover:bg-secondary/50 transition">
                    <td className="py-3 px-2 font-mono text-xs">{i.id}</td>
                    <td className="py-3 px-2 font-medium">{i.type}</td>
                    <td className="py-3 px-2 font-mono">{i.road}</td>
                    <td className="py-3 px-2">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        i.status === "Active" ? "bg-traffic-red/10 text-traffic-red" :
                        i.status === "Monitoring" ? "bg-traffic-yellow/10 text-traffic-yellow" :
                        "bg-traffic-green/10 text-traffic-green"
                      }`}>{i.status}</span>
                    </td>
                    <td className="py-3 px-2">{i.agent}</td>
                    <td className="py-3 px-2 text-muted-foreground font-mono text-xs">{i.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function Bar({ label, value, tone }: { label: string; value: number; tone: "green" | "yellow" | "red" }) {
  const c = tone === "green" ? "bg-traffic-green" : tone === "yellow" ? "bg-traffic-yellow" : "bg-traffic-red";
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="font-medium">{label}</span>
        <span className="font-mono font-bold">{value}%</span>
      </div>
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div className={`h-full ${c} transition-all`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}