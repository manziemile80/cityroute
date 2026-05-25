import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { TrafficMap } from "@/components/traffic-map";
import { Mic, Search, ArrowRight, X, CornerUpRight, CornerUpLeft, ArrowUp, MapPin, Flag, Check } from "lucide-react";
import { requireAuth } from "@/lib/route-guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Driver Dashboard · SmartPath Rwanda" }] }),
  beforeLoad: () => requireAuth(),
  component: Dashboard,
});

type Step = { icon: "start" | "right" | "left" | "straight" | "end"; instruction: string; distance: string };

const routes = [
  {
    kind: "Fastest",
    segmentIds: ["seg-kn1", "seg-kg11", "seg-kimironko"],
    time: "14m",
    distance: "6.4 km",
    via: "Via KN 5 Rd · No major delays · Fuel +12%",
    bars: [["green", "flex-1"], ["yellow", "w-8"], ["green", "w-4"]] as const,
    steps: [
      { icon: "start", instruction: "Depart from Kigali Heights heading east on KG 7 Ave", distance: "0.0 km" },
      { icon: "right", instruction: "Turn right onto KN 5 Rd toward city center", distance: "0.4 km" },
      { icon: "straight", instruction: "Continue straight through Kacyiru roundabout (2nd exit)", distance: "1.8 km" },
      { icon: "left", instruction: "Slight left onto KG 11 Ave at Kimironko junction", distance: "3.2 km" },
      { icon: "straight", instruction: "Stay on KG 11 Ave past Remera bus park", distance: "4.7 km" },
      { icon: "right", instruction: "Turn right onto Airport Rd (KN 5)", distance: "5.9 km" },
      { icon: "end", instruction: "Arrive at Kigali International Airport on the right", distance: "6.4 km" },
    ] as Step[],
  },
  {
    kind: "Shortest",
    segmentIds: ["seg-kg11", "seg-kimironko"],
    time: "19m",
    distance: "5.2 km",
    via: "Via KG 11 Ave · Heavy traffic at Remera junction",
    bars: [["green", "flex-1"], ["red", "w-12"], ["green", "w-6"]] as const,
    steps: [
      { icon: "start", instruction: "Depart from Kigali Heights onto KG 7 Ave", distance: "0.0 km" },
      { icon: "left", instruction: "Turn left onto KG 11 Ave", distance: "0.3 km" },
      { icon: "straight", instruction: "Proceed through Remera junction — expect 6 min delay", distance: "2.1 km" },
      { icon: "right", instruction: "Turn right toward Airport Rd", distance: "4.4 km" },
      { icon: "end", instruction: "Arrive at Kigali International Airport", distance: "5.2 km" },
    ] as Step[],
  },
  {
    kind: "Scenic",
    segmentIds: ["seg-kg9", "seg-sonatube"],
    time: "26m",
    distance: "8.0 km",
    via: "Via Kimihurura bypass · Smooth flow, longer distance",
    bars: [["green", "flex-1"], ["green", "w-10"], ["yellow", "w-4"]] as const,
    steps: [
      { icon: "start", instruction: "Depart from Kigali Heights on KG 7 Ave", distance: "0.0 km" },
      { icon: "right", instruction: "Turn right onto Kimihurura bypass", distance: "0.6 km" },
      { icon: "straight", instruction: "Continue along Nyarutarama Rd past the lake", distance: "2.9 km" },
      { icon: "left", instruction: "Turn left onto KG 9 Ave", distance: "5.1 km" },
      { icon: "right", instruction: "Merge right onto Airport Rd", distance: "7.2 km" },
      { icon: "end", instruction: "Arrive at Kigali International Airport", distance: "8.0 km" },
    ] as Step[],
  },
];

function Dashboard() {
  const { user } = useAuth();
  const [selected, setSelected] = useState(0);
  const [voice, setVoice] = useState(true);
  const [navigating, setNavigating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const activeRoute = routes[selected];
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);

  // Persist selected route to backend so incident triggers create notifications.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      await supabase.from("active_routes").update({ is_active: false }).eq("user_id", user.id);
      const { data, error } = await supabase
        .from("active_routes")
        .insert({
          user_id: user.id,
          name: activeRoute.kind,
          origin: "Kigali Heights",
          destination: "Kigali Int. Airport",
          segment_ids: activeRoute.segmentIds,
          distance_km: parseFloat(activeRoute.distance),
          eta_minutes: parseInt(activeRoute.time),
          is_active: true,
        })
        .select("id")
        .single();
      if (!cancelled && !error && data) setActiveRouteId(data.id);
    })();
    return () => {
      cancelled = true;
    };
  }, [selected, user, activeRoute]);

  const startNavigation = () => {
    setCurrentStep(0);
    setNavigating(true);
    toast.success(`Navigating ${activeRoute.kind} route`, {
      description: "You'll receive live alerts if conditions on your route change.",
    });
  };
  const nextStep = () => {
    if (currentStep < activeRoute.steps.length - 1) setCurrentStep((s) => s + 1);
  };
  const prevStep = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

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
                Suggested Routes · Click to select
              </h3>
              {routes.map((r, i) => (
                <button
                  key={r.kind}
                  onClick={() => {
                    setSelected(i);
                    setNavigating(false);
                  }}
                  className={`w-full text-left p-4 rounded-xl bg-card transition-all ${
                    selected === i
                      ? "ring-2 ring-brand-blue shadow-lg"
                      : "ring-1 ring-black/5 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-xs font-bold uppercase flex items-center gap-1.5 ${selected === i ? "text-brand-blue" : ""}`}>
                      {selected === i && <Check className="size-3" />}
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
            <div className="h-[640px] relative">
              <TrafficMap highlightedSegmentIds={activeRoute.segmentIds} />
              {navigating && (
                <DirectionsOverlay
                  route={activeRoute}
                  currentStep={currentStep}
                  onNext={nextStep}
                  onPrev={prevStep}
                  onClose={() => setNavigating(false)}
                />
              )}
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

            <button
              onClick={startNavigation}
              className="w-full py-4 bg-brand-blue text-white rounded-2xl font-bold text-sm shadow-xl shadow-brand-blue/20 hover:brightness-110 transition flex items-center justify-center gap-2"
            >
              Start {activeRoute.kind} Route ({activeRoute.time}) <ArrowRight className="size-4" />
            </button>

            <div className="p-5 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase tracking-tight">Turn-by-turn</h3>
                <span className="text-[10px] font-mono text-muted-foreground uppercase">
                  {activeRoute.steps.length} steps · {activeRoute.distance}
                </span>
              </div>
              <ol className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {activeRoute.steps.map((s, i) => (
                  <li key={i} className="flex gap-3 text-xs">
                    <div className="flex flex-col items-center">
                      <div className="size-7 rounded-full bg-secondary flex items-center justify-center shrink-0">
                        <StepIcon icon={s.icon} />
                      </div>
                      {i < activeRoute.steps.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="font-medium leading-relaxed">{s.instruction}</div>
                      <div className="text-[10px] font-mono text-muted-foreground mt-0.5">{s.distance}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function StepIcon({ icon }: { icon: Step["icon"] }) {
  const cls = "size-3.5";
  if (icon === "start") return <MapPin className={cls + " text-brand-blue"} />;
  if (icon === "end") return <Flag className={cls + " text-brand-orange"} />;
  if (icon === "right") return <CornerUpRight className={cls} />;
  if (icon === "left") return <CornerUpLeft className={cls} />;
  return <ArrowUp className={cls} />;
}

function DirectionsOverlay({
  route,
  currentStep,
  onNext,
  onPrev,
  onClose,
}: {
  route: (typeof routes)[number];
  currentStep: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}) {
  const step = route.steps[currentStep];
  const isLast = currentStep === route.steps.length - 1;
  const progress = ((currentStep + 1) / route.steps.length) * 100;
  return (
    <div className="absolute top-4 left-4 right-4 z-10 bg-slate-900/95 backdrop-blur text-white rounded-2xl shadow-2xl ring-1 ring-white/10 p-5 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="size-12 rounded-xl bg-brand-blue flex items-center justify-center shrink-0">
            <StepIcon icon={step.icon} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-widest text-brand-blue mb-1">
              Step {currentStep + 1} of {route.steps.length} · {route.kind} route
            </div>
            <div className="font-bold text-base leading-tight">{step.instruction}</div>
            <div className="text-[11px] font-mono text-white/60 mt-1">at {step.distance}</div>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close navigation"
          className="size-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="mt-4 h-1 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full bg-brand-blue transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-4 flex gap-2">
        <button
          onClick={onPrev}
          disabled={currentStep === 0}
          className="flex-1 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        {isLast ? (
          <button
            onClick={onClose}
            className="flex-1 h-10 rounded-lg bg-traffic-green text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Check className="size-3.5" /> Arrived
          </button>
        ) : (
          <button
            onClick={onNext}
            className="flex-1 h-10 rounded-lg bg-brand-blue text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
          >
            Next step <ArrowRight className="size-3.5" />
          </button>
        )}
      </div>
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