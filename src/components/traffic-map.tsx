import { useState } from "react";
import { useTraffic, statusTone, type Segment as DbSegment } from "@/lib/traffic";

// Display-only road geometry; tone now comes from live segments by id.
const ROADS: Array<{ id: string; d: string; label: string }> = [
  { id: "seg-nyabugogo", d: "M 80 380 Q 240 320 380 360", label: "Nyabugogo" },
  { id: "seg-kn3", d: "M 380 360 Q 460 320 560 300", label: "KN 3 Rd" },
  { id: "seg-kk15", d: "M 380 360 Q 320 460 280 540 T 200 660", label: "KK 15 Rd" },
  { id: "seg-kimironko", d: "M 560 220 Q 660 200 760 180", label: "Kimironko" },
  { id: "seg-kg11", d: "M 380 360 Q 460 280 560 220", label: "KG 11 Ave" },
  { id: "seg-sonatube", d: "M 380 360 Q 520 420 700 460", label: "Sonatube" },
  { id: "seg-kn1", d: "M 120 200 Q 240 260 380 280", label: "KN 1 Rd" },
  { id: "seg-kg9", d: "M 700 320 Q 820 340 920 420", label: "KG 9 Ave" },
];

const tones = {
  green: "var(--traffic-green)",
  yellow: "var(--traffic-yellow)",
  red: "var(--traffic-red)",
};

const SEGMENT_PIN: Record<string, { x: number; y: number }> = {
  "seg-nyabugogo": { x: 220, y: 350 },
  "seg-kn3": { x: 470, y: 320 },
  "seg-kk15": { x: 280, y: 540 },
  "seg-kimironko": { x: 660, y: 200 },
  "seg-kg11": { x: 470, y: 280 },
  "seg-sonatube": { x: 540, y: 430 },
  "seg-kn1": { x: 250, y: 240 },
  "seg-kg9": { x: 810, y: 360 },
};

export function TrafficMap({
  height = "100%",
  highlightedSegmentIds,
}: {
  height?: number | string;
  highlightedSegmentIds?: string[];
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const { segments, incidents } = useTraffic();
  const byId = new Map<string, DbSegment>(segments.map((s) => [s.id, s]));
  const highlighted = new Set(highlightedSegmentIds ?? []);

  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl ring-1 ring-black/5 dark:ring-white/5 shadow-2xl bg-[#f5efe4] dark:bg-slate-900"
      style={{ height }}
    >
      {/* Map background grid */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
          </pattern>
          {/* River */}
        </defs>
        <rect width="1000" height="700" fill="url(#grid)" className="text-foreground" />

        {/* District blocks */}
        {Array.from({ length: 30 }).map((_, i) => {
          const x = (i * 137) % 950;
          const y = (i * 211) % 650;
          const w = 40 + ((i * 17) % 80);
          const h = 30 + ((i * 13) % 60);
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={w}
              height={h}
              fill="currentColor"
              className="text-foreground"
              opacity="0.05"
              rx="3"
            />
          );
        })}

        {/* River curve */}
        <path
          d="M -20 480 Q 200 420 420 500 T 800 460 T 1040 520"
          stroke="oklch(0.7 0.1 230)"
          strokeWidth="14"
          fill="none"
          opacity="0.25"
          strokeLinecap="round"
        />

        {/* Road glow */}
        {ROADS.map((r, i) => {
          const live = byId.get(r.id);
          const tone = live ? statusTone(live.status) : "green";
          return (
          <path
            key={`glow-${i}`}
            d={r.d}
            stroke={tones[tone]}
            strokeWidth={highlighted.has(r.id) ? 22 : 14}
            fill="none"
            opacity={highlighted.has(r.id) ? 0.45 : 0.25}
            strokeLinecap="round"
          />
          );
        })}
        {/* Roads */}
        {ROADS.map((r, i) => {
          const live = byId.get(r.id);
          const tone = live ? statusTone(live.status) : "green";
          const label = live
            ? `${r.label} · ${live.congestion_level}% · ${live.avg_speed_kmh} km/h`
            : r.label;
          return (
          <g key={i} onMouseEnter={() => setHovered(label)} onMouseLeave={() => setHovered(null)}>
            <path
              d={r.d}
              stroke={tones[tone]}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              style={{ cursor: "pointer" }}
            />
            <path
              d={r.d}
              stroke="white"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray="4 12"
              strokeLinecap="round"
              opacity="0.7"
              className="animate-dash"
            />
          </g>
          );
        })}

        {/* Driver location */}
        <g>
          <circle cx="380" cy="360" r="22" fill="var(--brand-blue)" opacity="0.2" className="animate-pulse-soft" />
          <circle cx="380" cy="360" r="10" fill="var(--brand-blue)" stroke="white" strokeWidth="3" />
        </g>

        {/* Destination */}
        <g>
          <circle cx="760" cy="140" r="8" fill="var(--brand-orange)" stroke="white" strokeWidth="2" />
          <rect x="754" y="106" width="60" height="22" rx="4" fill="#0f172a" />
          <text x="784" y="121" fill="white" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="Inter">
            Airport
          </text>
        </g>

        {/* Live incidents */}
        {incidents.map((inc) => {
          const pin = inc.segment_id ? SEGMENT_PIN[inc.segment_id] : null;
          if (!pin) return null;
          const tone = inc.severity === "critical" || inc.severity === "high" || inc.type === "closure" ? "red" : "yellow";
          return (
            <g key={inc.id}>
              <circle cx={pin.x} cy={pin.y} r="16" fill={tones[tone]} opacity="0.25" className="animate-pulse-soft" />
              <circle cx={pin.x} cy={pin.y} r="7" fill={tones[tone]} stroke="white" strokeWidth="2" />
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute top-6 right-6 bg-card/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm border border-border flex flex-col gap-2">
        <LegendDot color="green" label="Fluid" />
        <LegendDot color="yellow" label="Moderate" />
        <LegendDot color="red" label="Congested" />
      </div>

      {/* Hover tooltip */}
      {hovered && (
        <div className="absolute top-6 left-6 bg-slate-900 text-white px-3 py-1.5 rounded-md text-[11px] font-mono uppercase tracking-wider">
          {hovered}
        </div>
      )}

      {/* Floating ETA */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6 sm:gap-8 ring-1 ring-white/20">
        <Stat label="Distance" value="6.4km" />
        <div className="h-8 w-px bg-white/10" />
        <Stat label="ETA" value="11:45" highlight />
        <div className="h-8 w-px bg-white/10" />
        <Stat label="Saved" value="+12m" greenTone />
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: "green" | "yellow" | "red"; label: string }) {
  const c = color === "green" ? "bg-traffic-green" : color === "yellow" ? "bg-traffic-yellow" : "bg-traffic-red";
  return (
    <div className="flex items-center gap-2">
      <div className={`size-2 rounded-full ${c}`} />
      <span className="text-[10px] font-bold uppercase">{label}</span>
    </div>
  );
}

function Stat({ label, value, highlight, greenTone }: { label: string; value: string; highlight?: boolean; greenTone?: boolean }) {
  return (
    <div className="text-center">
      <div className={`text-[10px] uppercase font-bold mb-1 ${highlight ? "text-brand-blue" : "text-white/50"}`}>
        {label}
      </div>
      <div className={`font-mono text-xl ${greenTone ? "text-traffic-green" : ""}`}>{value}</div>
    </div>
  );
}