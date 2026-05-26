import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SiteNav, AiStrip } from "@/components/site-nav";
import { GoogleRouteMap } from "@/components/google-route-map";
import { Mic, ArrowRight, X, CornerUpRight, CornerUpLeft, ArrowUp, MapPin, Flag, Check, Zap, Ruler, Loader2 } from "lucide-react";
import { requireAuth } from "@/lib/route-guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { KIGALI_PLACES, placeById } from "@/lib/kigali-places";
import { computeRoutes, type RouteResult } from "@/lib/routing.functions";
import { useTraffic } from "@/lib/traffic";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Driver Dashboard · SmartPath Rwanda" }] }),
  beforeLoad: () => requireAuth(),
  component: Dashboard,
});

type Step = { icon: "start" | "right" | "left" | "straight" | "end"; instruction: string; distance: string };

function stripHtml(s: string) {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function maneuverIcon(m?: string): Step["icon"] {
  if (!m) return "straight";
  if (m.includes("LEFT")) return "left";
  if (m.includes("RIGHT")) return "right";
  if (m.includes("DESTINATION")) return "end";
  return "straight";
}
function fmtKm(meters: number) {
  return (meters / 1000).toFixed(1) + " km";
}
function fmtMin(sec: number) {
  const m = Math.round(sec / 60);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

function Dashboard() {
  const { user } = useAuth();
  const { incidents } = useTraffic();
  const [originId, setOriginId] = useState("nyabugogo");
  const [destId, setDestId] = useState("sonatube");
  const [selected, setSelected] = useState(0);
  const [voice, setVoice] = useState(true);
  const [navigating, setNavigating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);

  const origin = placeById(originId);
  const destination = placeById(destId);

  const fetchRoutes = useServerFn(computeRoutes);
  const routesQuery = useQuery({
    queryKey: ["routes", originId, destId],
    queryFn: () =>
      fetchRoutes({
        data: {
          origin: { lat: origin.lat, lng: origin.lng },
          destination: { lat: destination.lat, lng: destination.lng },
        },
      }),
    enabled: originId !== destId,
    staleTime: 60_000,
  });

  const apiRoutes: RouteResult[] = routesQuery.data?.routes ?? [];

  // Rank: fastest = min duration, shortest = min distance.
  const rankedRoutes = useMemo(() => {
    if (!apiRoutes.length) return [];
    const fastestIdx = apiRoutes.reduce((b, r, i, a) => (r.durationSeconds < a[b].durationSeconds ? i : b), 0);
    const shortestIdx = apiRoutes.reduce((b, r, i, a) => (r.distanceMeters < a[b].distanceMeters ? i : b), 0);
    return apiRoutes.map((r, i) => {
      const tags: string[] = [];
      if (i === fastestIdx) tags.push("Fastest");
      if (i === shortestIdx && shortestIdx !== fastestIdx) tags.push("Shortest");
      if (!tags.length) tags.push("Alternative");
      return { ...r, tags, index: i };
    });
  }, [apiRoutes]);

  // Reset selection when routes change.
  useEffect(() => {
    setSelected(0);
    setNavigating(false);
  }, [originId, destId, apiRoutes.length]);

  const activeRoute = apiRoutes[selected];

  // Persist selected route so backend triggers can notify on incidents.
  useEffect(() => {
    if (!user || !activeRoute) return;
    let cancelled = false;
    (async () => {
      await supabase.from("active_routes").update({ is_active: false }).eq("user_id", user.id);
      const { data, error } = await supabase
        .from("active_routes")
        .insert({
          user_id: user.id,
          name: rankedRoutes[selected]?.tags[0] ?? "Route",
          origin: origin.name,
          destination: destination.name,
          segment_ids: [],
          distance_km: activeRoute.distanceMeters / 1000,
          eta_minutes: Math.round(activeRoute.durationSeconds / 60),
          is_active: true,
        })
        .select("id")
        .single();
      if (!cancelled && !error && data) setActiveRouteId(data.id);
    })();
    return () => {
      cancelled = true;
    };
  }, [selected, user, activeRoute, origin.name, destination.name, rankedRoutes]);

  const steps: Step[] = (activeRoute?.steps ?? []).map((s, i, arr) => ({
    icon: i === 0 ? "start" : i === arr.length - 1 ? "end" : maneuverIcon(s.maneuver),
    instruction: stripHtml(s.instruction),
    distance: fmtKm(s.distanceMeters),
  }));

  const startNavigation = () => {
    if (!activeRoute) return;
    setCurrentStep(0);
    setNavigating(true);
    toast.success(`Navigating ${rankedRoutes[selected]?.tags[0]} route`, {
      description: "You'll receive live alerts if conditions on your route change.",
    });
  };
  const nextStep = () => {
    if (currentStep < steps.length - 1) setCurrentStep((s) => s + 1);
  };
  const prevStep = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const swap = () => {
    setOriginId(destId);
    setDestId(originId);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <AiStrip />

      <main className="p-4 md:p-6 max-w-[1600px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: destination chooser + ranked routes */}
          <aside className="lg:col-span-3 space-y-6 animate-slide-up">
            <div className="p-5 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm border border-border">
              <h2 className="text-sm font-bold uppercase tracking-tight mb-4">Choose destination</h2>
              <div className="space-y-3">
                <PlaceSelect color="bg-slate-400" label="From" value={originId} onChange={setOriginId} excludeId={destId} />
                <PlaceSelect color="bg-brand-orange" label="To" value={destId} onChange={setDestId} excludeId={originId} />
                <button
                  onClick={swap}
                  className="w-full text-[11px] font-bold uppercase tracking-wider text-brand-blue hover:underline"
                >
                  ⇅ Swap
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider px-1">
                Live routes · Click to select
              </h3>
              {routesQuery.isLoading && (
                <div className="p-6 rounded-xl bg-card ring-1 ring-black/5 flex items-center gap-3 text-xs text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Asking Google Maps for live alternatives…
                </div>
              )}
              {routesQuery.isError && (
                <div className="p-4 rounded-xl bg-traffic-red/10 text-xs text-traffic-red">
                  Couldn't fetch routes. {(routesQuery.error as Error).message}
                </div>
              )}
              {!routesQuery.isLoading &&
                rankedRoutes.map((r) => (
                  <button
                    key={r.index}
                    onClick={() => {
                      setSelected(r.index);
                      setNavigating(false);
                    }}
                    className={`w-full text-left p-4 rounded-xl bg-card transition-all ${
                      selected === r.index
                        ? "ring-2 ring-brand-blue shadow-lg"
                        : "ring-1 ring-black/5 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="flex items-center gap-1.5">
                        {selected === r.index && <Check className="size-3 text-brand-blue" />}
                        {r.tags.map((t) => (
                          <span
                            key={t}
                            className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              t === "Fastest"
                                ? "bg-brand-blue/15 text-brand-blue"
                                : t === "Shortest"
                                ? "bg-traffic-green/15 text-traffic-green"
                                : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {t === "Fastest" ? <Zap className="inline size-2.5 mr-0.5" /> : t === "Shortest" ? <Ruler className="inline size-2.5 mr-0.5" /> : null}
                            {t}
                          </span>
                        ))}
                      </span>
                      <span className="font-mono text-lg font-bold">{fmtMin(r.durationSeconds)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-2">
                      <span>{fmtKm(r.distanceMeters)}</span>
                      <span>{r.steps.length} steps</span>
                    </div>
                    {r.label && <div className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">via {r.label}</div>}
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

          {/* Center: live Google map */}
          <div className="lg:col-span-6 animate-slide-up [animation-delay:100ms]">
            <div className="h-[640px] relative">
              <GoogleRouteMap
                origin={{ lat: origin.lat, lng: origin.lng, label: origin.name }}
                destination={{ lat: destination.lat, lng: destination.lng, label: destination.name }}
                routes={apiRoutes}
                selectedIndex={selected}
                onSelect={(i) => {
                  setSelected(i);
                  setNavigating(false);
                }}
              />
              {navigating && activeRoute && (
                <DirectionsOverlay
                  kind={rankedRoutes[selected]?.tags[0] ?? "Route"}
                  steps={steps}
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
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Live Incidents</h3>
              <div className="space-y-4">
                {incidents.length === 0 && (
                  <div className="text-xs text-muted-foreground">No active incidents in Kigali right now.</div>
                )}
                {incidents.slice(0, 4).map((inc) => (
                  <Alert
                    key={inc.id}
                    tone={inc.severity === "high" || inc.severity === "critical" || inc.type === "closure" ? "red" : "yellow"}
                    title={`${inc.type.toUpperCase()}: ${inc.location ?? "Kigali"}`}
                    body={inc.description ?? "Drive with caution."}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={startNavigation}
              disabled={!activeRoute}
              className="w-full py-4 bg-brand-blue text-white rounded-2xl font-bold text-sm shadow-xl shadow-brand-blue/20 hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {activeRoute
                ? `Start ${rankedRoutes[selected]?.tags[0]} Route (${fmtMin(activeRoute.durationSeconds)})`
                : "Select origin & destination"}
              <ArrowRight className="size-4" />
            </button>

            <div className="p-5 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase tracking-tight">Turn-by-turn</h3>
                <span className="text-[10px] font-mono text-muted-foreground uppercase">
                  {steps.length} steps · {activeRoute ? fmtKm(activeRoute.distanceMeters) : "—"}
                </span>
              </div>
              <ol className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-3 text-xs">
                    <div className="flex flex-col items-center">
                      <div className="size-7 rounded-full bg-secondary flex items-center justify-center shrink-0">
                        <StepIcon icon={s.icon} />
                      </div>
                      {i < steps.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="font-medium leading-relaxed">{s.instruction}</div>
                      <div className="text-[10px] font-mono text-muted-foreground mt-0.5">{s.distance}</div>
                    </div>
                  </li>
                ))}
                {!steps.length && !routesQuery.isLoading && (
                  <li className="text-xs text-muted-foreground">Pick a route to see turn-by-turn directions.</li>
                )}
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
  kind,
  steps,
  currentStep,
  onNext,
  onPrev,
  onClose,
}: {
  kind: string;
  steps: Step[];
  currentStep: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}) {
  const step = steps[currentStep];
  if (!step) return null;
  const isLast = currentStep === steps.length - 1;
  const progress = ((currentStep + 1) / steps.length) * 100;
  return (
    <div className="absolute top-4 left-4 right-4 z-10 bg-slate-900/95 backdrop-blur text-white rounded-2xl shadow-2xl ring-1 ring-white/10 p-5 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="size-12 rounded-xl bg-brand-blue flex items-center justify-center shrink-0">
            <StepIcon icon={step.icon} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-widest text-brand-blue mb-1">
              Step {currentStep + 1} of {steps.length} · {kind} route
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

function PlaceSelect({
  label,
  color,
  value,
  onChange,
  excludeId,
}: {
  label: string;
  color: string;
  value: string;
  onChange: (id: string) => void;
  excludeId?: string;
}) {
  return (
    <div className="relative">
      <div className={`absolute left-3 top-1/2 -translate-y-1/2 size-2 rounded-full ${color}`} />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold uppercase text-muted-foreground tracking-wider">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-8 pr-12 py-2 text-sm bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue/20 appearance-none cursor-pointer"
      >
        {KIGALI_PLACES.filter((p) => p.id !== excludeId).map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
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