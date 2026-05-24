import { useState } from "react";

type Segment = { d: string; tone: "green" | "yellow" | "red"; label?: string };

const segments: Segment[] = [
  { d: "M 80 380 Q 240 320 380 360 T 700 320", tone: "green", label: "KN 5 Rd" },
  { d: "M 380 360 Q 460 280 560 220 T 760 140", tone: "yellow", label: "KG 11 Ave" },
  { d: "M 380 360 Q 320 460 280 540 T 200 660", tone: "red", label: "KN 3 Rd" },
  { d: "M 560 220 Q 660 260 720 360 T 820 540", tone: "yellow" },
  { d: "M 120 200 Q 240 260 380 280", tone: "green" },
  { d: "M 700 320 Q 820 340 920 420", tone: "green" },
  { d: "M 280 540 Q 400 580 520 560 T 760 580", tone: "red" },
];

const tones = {
  green: "var(--traffic-green)",
  yellow: "var(--traffic-yellow)",
  red: "var(--traffic-red)",
};

const incidents = [
  { x: 280, y: 540, tone: "red", label: "Road Closure" },
  { x: 560, y: 220, tone: "yellow", label: "Slow" },
  { x: 760, y: 580, tone: "red", label: "Accident" },
];

export function TrafficMap({ height = "100%" }: { height?: number | string }) {
  const [hovered, setHovered] = useState<string | null>(null);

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
        {segments.map((s, i) => (
          <path
            key={`glow-${i}`}
            d={s.d}
            stroke={tones[s.tone]}
            strokeWidth="14"
            fill="none"
            opacity="0.25"
            strokeLinecap="round"
          />
        ))}
        {/* Roads */}
        {segments.map((s, i) => (
          <g key={i} onMouseEnter={() => setHovered(s.label ?? null)} onMouseLeave={() => setHovered(null)}>
            <path
              d={s.d}
              stroke={tones[s.tone]}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              style={{ cursor: s.label ? "pointer" : "default" }}
            />
            <path
              d={s.d}
              stroke="white"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray="4 12"
              strokeLinecap="round"
              opacity="0.7"
              className="animate-dash"
            />
          </g>
        ))}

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

        {/* Incidents */}
        {incidents.map((i, idx) => (
          <g key={idx}>
            <circle cx={i.x} cy={i.y} r="14" fill={tones[i.tone as "red" | "yellow"]} opacity="0.25" className="animate-pulse-soft" />
            <circle cx={i.x} cy={i.y} r="6" fill={tones[i.tone as "red" | "yellow"]} stroke="white" strokeWidth="2" />
          </g>
        ))}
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