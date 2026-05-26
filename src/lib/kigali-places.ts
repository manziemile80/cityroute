export type Place = { id: string; name: string; lat: number; lng: number };

export const KIGALI_PLACES: Place[] = [
  { id: "nyabugogo", name: "Nyabugogo", lat: -1.9395, lng: 30.0444 },
  { id: "sonatube", name: "Sonatube", lat: -1.9706, lng: 30.1108 },
  { id: "kimironko", name: "Kimironko", lat: -1.9355, lng: 30.1278 },
  { id: "remera", name: "Remera", lat: -1.9577, lng: 30.1127 },
  { id: "kacyiru", name: "Kacyiru", lat: -1.9356, lng: 30.0867 },
  { id: "kigali-heights", name: "Kigali Heights", lat: -1.9536, lng: 30.0921 },
  { id: "nyamirambo", name: "Nyamirambo", lat: -1.9774, lng: 30.0481 },
  { id: "kicukiro", name: "Kicukiro", lat: -1.9885, lng: 30.1037 },
  { id: "airport", name: "Kigali Int. Airport", lat: -1.9686, lng: 30.1395 },
  { id: "cbd", name: "Downtown (CBD)", lat: -1.9499, lng: 30.0589 },
  { id: "gisozi", name: "Gisozi", lat: -1.9181, lng: 30.0833 },
  { id: "kabuga", name: "Kabuga", lat: -1.9395, lng: 30.2050 },
];

export const placeById = (id: string) => KIGALI_PLACES.find((p) => p.id === id)!;