/// <reference types="google.maps" />
import { useEffect, useRef } from "react";
import type { RouteResult } from "@/lib/routing.functions";

declare global {
  interface Window {
    google?: typeof google;
    __smartpathInitMap?: () => void;
  }
}

const SCRIPT_ID = "google-maps-js";

function loadGoogleMaps(): Promise<typeof google> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") return reject(new Error("No window"));
    if (window.google?.maps) return resolve(window.google);

    const key = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
    const channel = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID;
    if (!key) return reject(new Error("Missing Google Maps browser key"));

    window.__smartpathInitMap = () => resolve(window.google!);

    if (document.getElementById(SCRIPT_ID)) return;
    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.async = true;
    s.defer = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&libraries=geometry&callback=__smartpathInitMap${
      channel ? `&channel=${channel}` : ""
    }`;
    s.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
}

export type RouteMapProps = {
  origin: { lat: number; lng: number; label: string };
  destination: { lat: number; lng: number; label: string };
  routes: RouteResult[];
  selectedIndex: number;
  onSelect: (i: number) => void;
};

export function GoogleRouteMap({ origin, destination, routes, selectedIndex, onSelect }: RouteMapProps) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlaysRef = useRef<google.maps.MVCObject[]>([]);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps().then((g) => {
      if (cancelled || !mapEl.current) return;
      mapRef.current = new g.maps.Map(mapEl.current, {
        center: { lat: -1.95, lng: 30.09 },
        zoom: 12,
        disableDefaultUI: true,
        zoomControl: true,
        styles: [
          { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
          { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] },
        ],
      });
    }).catch((e) => console.error(e));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const g = window.google;
    const map = mapRef.current;
    if (!g || !map) return;

    overlaysRef.current.forEach((o) => (o as unknown as { setMap(m: null): void }).setMap(null));
    overlaysRef.current = [];

    const bounds = new g.maps.LatLngBounds();

    // Draw routes (selected on top, brighter)
    routes.forEach((r, i) => {
      const path = g.maps.geometry.encoding.decodePath(r.encodedPolyline);
      const isSel = i === selectedIndex;
      const poly = new g.maps.Polyline({
        path,
        strokeColor: isSel ? "#2563eb" : "#94a3b8",
        strokeOpacity: isSel ? 0.95 : 0.55,
        strokeWeight: isSel ? 7 : 4,
        zIndex: isSel ? 10 : 1,
        map,
      });
      poly.addListener("click", () => onSelect(i));
      overlaysRef.current.push(poly);
      path.forEach((p: google.maps.LatLng) => bounds.extend(p));
    });

    const o = new g.maps.Marker({
      position: origin,
      map,
      label: { text: "A", color: "#fff", fontWeight: "700" },
      title: origin.label,
    });
    const d = new g.maps.Marker({
      position: destination,
      map,
      label: { text: "B", color: "#fff", fontWeight: "700" },
      title: destination.label,
    });
    overlaysRef.current.push(o, d);
    bounds.extend(origin);
    bounds.extend(destination);
    if (!bounds.isEmpty()) map.fitBounds(bounds, 60);
  }, [routes, selectedIndex, origin, destination, onSelect]);

  return <div ref={mapEl} className="absolute inset-0 rounded-3xl overflow-hidden ring-1 ring-black/5 shadow-2xl" />;
}