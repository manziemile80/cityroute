import { createFileRoute } from "@tanstack/react-router";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { TrafficMap } from "@/components/traffic-map";
import { requireAdmin } from "@/lib/route-guard";
import { useTraffic } from "@/lib/traffic";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Panel · SmartPath Rwanda" }] }),
  beforeLoad: () => requireAdmin(),
  component: AdminPage,
});

function AdminPage() {
  const { segments, incidents } = useTraffic();
  const { user } = useAuth();
  const [segmentId, setSegmentId] = useState("seg-kn3");
  const [type, setType] = useState<"accident" | "closure" | "jam" | "hazard" | "event">("jam");
  const [severity, setSeverity] = useState<"low" | "medium" | "high" | "critical">("high");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  const createIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const seg = segments.find((s) => s.id === segmentId);
    const { error } = await supabase.from("incidents").insert({
      segment_id: segmentId,
      type,
      severity,
      description: description || `${type} reported on ${seg?.name}`,
      location: seg?.name,
      active: true,
      reported_by: user.id,
    });
    setBusy(false);
    if (error) toast.error("Failed to create incident", { description: error.message });
    else {
      toast.success("Incident broadcast — drivers on this segment have been notified.");
      setDescription("");
    }
  };

  const resolve = async (id: string) => {
    await supabase.from("incidents").update({ active: false }).eq("id", id);
  };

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
            {incidents.length} live incidents
          </span>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[480px]">
            <TrafficMap />
          </div>
          <form onSubmit={createIncident} className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-tight">Broadcast incident</h2>
            <label className="block">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Segment</span>
              <select value={segmentId} onChange={(e) => setSegmentId(e.target.value)} className="mt-1.5 w-full h-10 px-3 text-sm bg-secondary border border-border rounded-lg">
                {segments.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Type</span>
                <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="mt-1.5 w-full h-10 px-3 text-sm bg-secondary border border-border rounded-lg">
                  <option value="jam">Jam</option><option value="accident">Accident</option><option value="closure">Closure</option><option value="hazard">Hazard</option><option value="event">Event</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Severity</span>
                <select value={severity} onChange={(e) => setSeverity(e.target.value as typeof severity)} className="mt-1.5 w-full h-10 px-3 text-sm bg-secondary border border-border rounded-lg">
                  <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
                </select>
              </label>
            </div>
            <label className="block">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Description</span>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Lane blocked, expect 15-min delays..." className="mt-1.5 w-full px-3 py-2 text-sm bg-secondary border border-border rounded-lg" />
            </label>
            <button type="submit" disabled={busy} className="w-full h-11 rounded-xl bg-brand-blue text-white font-bold text-sm hover:brightness-110 transition disabled:opacity-60">
              {busy ? "Broadcasting…" : "Broadcast to affected drivers"}
            </button>
          </form>
        </div>

        <div className="mt-6 p-6 rounded-2xl bg-card border border-border">
          <h2 className="text-sm font-bold uppercase tracking-tight mb-5">Active incidents ({incidents.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-border">
                  <th className="text-left py-3 px-2 font-bold">ID</th>
                  <th className="text-left py-3 px-2 font-bold">Type</th>
                  <th className="text-left py-3 px-2 font-bold">Severity</th>
                  <th className="text-left py-3 px-2 font-bold">Location</th>
                  <th className="text-left py-3 px-2 font-bold">Updated</th>
                  <th className="text-left py-3 px-2 font-bold"></th>
                </tr>
              </thead>
              <tbody>
                {incidents.length === 0 && (
                  <tr><td colSpan={6} className="py-6 text-center text-muted-foreground text-xs">No active incidents.</td></tr>
                )}
                {incidents.map((i) => (
                  <tr key={i.id} className="border-b border-border hover:bg-secondary/50 transition">
                    <td className="py-3 px-2 font-mono text-[10px]">{i.id.slice(0, 8)}</td>
                    <td className="py-3 px-2 font-medium capitalize">{i.type}</td>
                    <td className="py-3 px-2">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        i.severity === "critical" || i.severity === "high" ? "bg-traffic-red/10 text-traffic-red" :
                        i.severity === "medium" ? "bg-traffic-yellow/10 text-traffic-yellow" :
                        "bg-traffic-green/10 text-traffic-green"
                      }`}>{i.severity}</span>
                    </td>
                    <td className="py-3 px-2 font-mono text-xs">{i.location ?? "—"}</td>
                    <td className="py-3 px-2 text-muted-foreground font-mono text-xs">{formatDistanceToNow(new Date(i.created_at), { addSuffix: true })}</td>
                    <td className="py-3 px-2"><button onClick={() => resolve(i.id)} className="text-[10px] font-bold uppercase text-brand-blue hover:underline">Resolve</button></td>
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