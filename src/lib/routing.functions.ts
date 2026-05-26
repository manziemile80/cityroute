import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  origin: z.object({ lat: z.number(), lng: z.number() }),
  destination: z.object({ lat: z.number(), lng: z.number() }),
});

export type RouteStep = {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
  maneuver?: string;
};

export type RouteResult = {
  label: string; // route description
  distanceMeters: number;
  durationSeconds: number;
  durationInTrafficSeconds: number;
  encodedPolyline: string;
  steps: RouteStep[];
};

export const computeRoutes = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }): Promise<{ routes: RouteResult[] }> => {
    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");
    if (!GOOGLE_MAPS_API_KEY) throw new Error("GOOGLE_MAPS_API_KEY is not configured");

    const url =
      "https://connector-gateway.lovable.dev/google_maps/routes/directions/v2:computeRoutes";

    const body = {
      origin: { location: { latLng: { latitude: data.origin.lat, longitude: data.origin.lng } } },
      destination: {
        location: { latLng: { latitude: data.destination.lat, longitude: data.destination.lng } },
      },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_AWARE",
      computeAlternativeRoutes: true,
      languageCode: "en-US",
      units: "METRIC",
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": GOOGLE_MAPS_API_KEY,
        "Content-Type": "application/json",
        "X-Goog-FieldMask":
          "routes.description,routes.distanceMeters,routes.duration,routes.staticDuration,routes.polyline.encodedPolyline,routes.legs.steps.navigationInstruction,routes.legs.steps.distanceMeters,routes.legs.steps.staticDuration",
      },
      body: JSON.stringify(body),
    });

    const json = (await res.json()) as {
      routes?: Array<{
        description?: string;
        distanceMeters: number;
        duration: string;
        staticDuration?: string;
        polyline: { encodedPolyline: string };
        legs: Array<{
          steps?: Array<{
            navigationInstruction?: { instructions?: string; maneuver?: string };
            distanceMeters?: number;
            staticDuration?: string;
          }>;
        }>;
      }>;
      error?: { message?: string };
    };

    if (!res.ok || !json.routes) {
      throw new Error(`Routes API failed [${res.status}]: ${json.error?.message ?? JSON.stringify(json)}`);
    }

    const parseSec = (d?: string) => (d ? parseInt(d.replace("s", ""), 10) : 0);

    const routes: RouteResult[] = json.routes.map((r) => ({
      label: r.description ?? "",
      distanceMeters: r.distanceMeters,
      durationSeconds: parseSec(r.duration),
      durationInTrafficSeconds: parseSec(r.duration),
      encodedPolyline: r.polyline.encodedPolyline,
      steps: (r.legs[0]?.steps ?? []).map((s) => ({
        instruction: s.navigationInstruction?.instructions ?? "Continue",
        maneuver: s.navigationInstruction?.maneuver,
        distanceMeters: s.distanceMeters ?? 0,
        durationSeconds: parseSec(s.staticDuration),
      })),
    }));

    return { routes };
  });