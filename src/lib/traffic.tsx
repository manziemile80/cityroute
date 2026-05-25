import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Segment = {
  id: string;
  name: string;
  road_code: string | null;
  congestion_level: number;
  status: "clear" | "slow" | "jam" | "blocked";
  avg_speed_kmh: number;
  path_coords: Array<{ x: number; y: number }>;
};

export type Incident = {
  id: string;
  segment_id: string | null;
  type: string;
  severity: string;
  description: string | null;
  location: string | null;
  lat: number | null;
  lng: number | null;
  active: boolean;
  created_at: string;
};

type Ctx = {
  segments: Segment[];
  incidents: Incident[];
  loading: boolean;
};

const TrafficCtx = createContext<Ctx | null>(null);

export function TrafficProvider({ children }: { children: ReactNode }) {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [{ data: segs }, { data: inc }] = await Promise.all([
        supabase.from("traffic_segments").select("*").order("name"),
        supabase.from("incidents").select("*").eq("active", true).order("created_at", { ascending: false }),
      ]);
      if (!mounted) return;
      setSegments((segs as unknown as Segment[]) || []);
      setIncidents((inc as unknown as Incident[]) || []);
      setLoading(false);
    })();

    const channel = supabase
      .channel("traffic")
      .on("postgres_changes", { event: "*", schema: "public", table: "traffic_segments" }, (p) => {
        const row = p.new as unknown as Segment;
        if (p.eventType === "DELETE") {
          setSegments((prev) => prev.filter((s) => s.id !== (p.old as Segment).id));
        } else {
          setSegments((prev) => {
            const next = prev.filter((s) => s.id !== row.id);
            return [...next, row].sort((a, b) => a.name.localeCompare(b.name));
          });
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "incidents" }, (p) => {
        if (p.eventType === "DELETE") {
          setIncidents((prev) => prev.filter((i) => i.id !== (p.old as Incident).id));
        } else {
          const row = p.new as unknown as Incident;
          setIncidents((prev) => {
            const rest = prev.filter((i) => i.id !== row.id);
            return row.active ? [row, ...rest] : rest;
          });
        }
      })
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return <TrafficCtx.Provider value={{ segments, incidents, loading }}>{children}</TrafficCtx.Provider>;
}

export function useTraffic() {
  const c = useContext(TrafficCtx);
  if (!c) throw new Error("useTraffic must be inside TrafficProvider");
  return c;
}

export function statusTone(status: Segment["status"]) {
  if (status === "clear") return "green" as const;
  if (status === "slow") return "yellow" as const;
  return "red" as const;
}