import "server-only";
import OpeningHours from "opening_hours";
import { classify, getCategory } from "./categories";
import type { CategoryId, OpenStatus, PlacesResponse, Restaurant } from "@/types/restaurant";
import { HOURS_OVERRIDES } from "@/data/hours-overrides";
import { CATEGORY_OVERRIDES, MANUAL_PLACES } from "@/data/manual-places";

/**
 * Restaurant discovery from OpenStreetMap via the free Overpass API (no API key).
 * Data © OpenStreetMap contributors, ODbL — attribution is shown in the UI.
 */
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const UA = "Pinka-Dapitan-Food-Finder/1.0";

export class PlacesError extends Error {
  constructor(public code: "upstream", message: string, public status = 502) {
    super(message);
  }
}


// Search only near Dapitan, then turn the city relation into a searchable area (fast).
const BBOX = "8.35,123.1,8.95,123.75";
const AREA = `rel["boundary"="administrative"]["name"~"^Dapitan"]["admin_level"~"^[4-8]$"](${BBOX});map_to_area->.a;`;

const FOOD_QUERY = `[out:json][timeout:60];
${AREA}
(
  nwr["amenity"~"^(restaurant|fast_food|cafe|food_court|ice_cream)$"](area.a);
  nwr["shop"~"^(bakery|pastry|confectionery|coffee|tea)$"](area.a);
);
out center tags;`;

const BOUNDARY_QUERY = `[out:json][timeout:60];
rel["boundary"="administrative"]["name"~"^Dapitan"]["admin_level"~"^[4-8]$"](${BBOX});
out geom;`;

async function overpass(query: string): Promise<any> {
  const errors: string[] = [];
  const brief = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 250);
  for (const url of ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(55_000),
        cache: "no-store",
      });
      const text = await res.text();
      if (!res.ok) { errors.push(`${url} HTTP ${res.status}: ${brief(text)}`); continue; }
      let json: any;
      try { json = JSON.parse(text); } catch { errors.push(`${url} non-JSON reply: ${brief(text)}`); continue; }
      if (json.remark && !json.elements?.length) { errors.push(`${url} ${json.remark}`); continue; }
      return json;
    } catch (e) {
      const err = e as Error & { cause?: { code?: string; message?: string } };
      errors.push(`${url} ${err.message}${err.cause ? ` (${err.cause.code ?? err.cause.message})` : ""}`);
    }
  }
  throw new PlacesError("upstream", `Overpass failed. ${errors.join(" | ")}`);
}

/** A Date whose *local* fields equal the current Manila wall-clock time (opening_hours reads local fields). */
function manilaNow(): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(new Date());
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
}

// function toStatus(tags: Record<string, string>): OpenStatus {
//   if (tags["disused:amenity"] || tags["opening_hours"] === "off") return "closed";
//   const raw = tags["opening_hours"];
//   if (!raw) return "unknown";
//   try {
//     const oh = new OpeningHours(raw);
//     const now = manilaNow();
//     if (oh.getUnknown(now)) return "unknown";
//     return oh.getState(now) ? "open" : "closed";
//   } catch {
//     return "unknown"; // unparseable hours are never treated as open
//   }
// }

function toStatus(tags: Record<string, string>, hours?: string): OpenStatus {
  if (tags["disused:amenity"] || hours === "off") return "closed";
  if (!hours) return "unknown";
  try {
    const oh = new OpeningHours(hours);
    const now = manilaNow();
    if (oh.getUnknown(now)) return "unknown";
    return oh.getState(now) ? "open" : "closed";
  } catch {
    return "unknown"; // unparseable hours are never treated as open
  }
}

function buildAddress(t: Record<string, string>) {
  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  const brgyRaw = t["addr:suburb"] || t["addr:village"] || t["addr:neighbourhood"] || t["addr:barangay"];
  const barangay = brgyRaw?.replace(/^(brgy\.?|barangay)\s+/i, "").trim();
  const address = [street, barangay ? `Brgy. ${barangay}` : "", "Dapitan City", "Zamboanga del Norte"].filter(Boolean).join(", ");
  return { address, barangay };
}

function typesFor(t: Record<string, string>): string[] {
  const out: string[] = [];
  if (t.amenity === "fast_food") out.push("fast_food_restaurant");
  if (t.amenity === "cafe") out.push("cafe");
  if (t.amenity === "ice_cream") out.push("ice_cream_shop");
  if (t.shop === "bakery" || t.shop === "pastry" || t.shop === "confectionery") out.push("bakery");
  if (t.shop === "coffee") out.push("cafe");
  return out;
}

function normalize(el: any): Restaurant | null {
  
  const t: Record<string, string> = el.tags ?? {};
  const name = t.name || t["name:en"];
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (!name || typeof lat !== "number" || typeof lng !== "number") return null;
  if (t["disused:amenity"] || t["abandoned:amenity"]) return null;

  const cuisine = (t.cuisine ?? "").replace(/[;_]/g, " ");
  const category = CATEGORY_OVERRIDES[name.trim().toLowerCase()] ?? classify(`${name} ${cuisine}`, typesFor(t));
  const { address, barangay } = buildAddress(t);
  const hours = t.opening_hours || HOURS_OVERRIDES[name.trim().toLowerCase()];
  return {
    id: `${el.type}/${el.id}`, // OpenStreetMap element id
    name,
    address,
    barangay,
    lat,
    lng,
    category,
    categoryLabel: getCategory(category).label,
    status: toStatus(t, hours),
    hours: hours ? [hours] : undefined,
    photos: [],
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
  };
}

// Short in-memory cache of the raw OSM response (status is recomputed on every request).
let rawCache: { at: number; elements: any[] } | null = null;

export async function discoverRestaurants(category?: CategoryId | null): Promise<PlacesResponse> {
  const ttl = Number(process.env.PLACES_CACHE_SECONDS ?? 600) * 1000;
  if (!rawCache || Date.now() - rawCache.at > ttl) {
    const json = await overpass(FOOD_QUERY);
    rawCache = { at: Date.now(), elements: json.elements ?? [] };
  }

  const byId = new Map<string, Restaurant>();
  for (const el of rawCache.elements) {
    const r = normalize(el);
    if (!r || byId.has(r.id)) continue;
    if (category && category !== "others" && r.category !== category) continue;
    byId.set(r.id, r);
  }

  // Places missing from OpenStreetMap that the owner added by hand (skipped if OSM now has the same name).
  const osmNames = new Set([...byId.values()].map((r) => r.name.trim().toLowerCase()));
  for (const m of MANUAL_PLACES) {
    const key = m.name.trim().toLowerCase();
    if (osmNames.has(key)) continue;
    if (category && category !== "others" && m.category !== category) continue;
    const id = `manual/${key.replace(/[^a-z0-9]+/g, "-")}`;
    byId.set(id, {
      id,
      name: m.name,
      address: [m.address, m.barangay ? `Brgy. ${m.barangay}` : "", "Dapitan City", "Zamboanga del Norte"].filter(Boolean).join(", "),
      barangay: m.barangay,
      lat: m.lat,
      lng: m.lng,
      category: m.category,
      categoryLabel: getCategory(m.category).label,
      status: toStatus({}, m.hours),
      hours: m.hours ? [m.hours] : undefined,
      photos: [],
      // Search by name so Google shows the real listing (hours, photos, reviews)
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${m.name} Dapitan City`)}`,
    });
  }

  // Open places first, then A–Z.
  const rank = (s: OpenStatus) => (s === "open" ? 0 : s === "unknown" ? 2 : 1);
  const restaurants = [...byId.values()].sort((a, b) => rank(a.status) - rank(b.status) || a.name.localeCompare(b.name));

  return { restaurants, meta: { fetchedAt: new Date().toISOString(), count: restaurants.length, source: "openstreetmap" } };
}

// ---- City boundary (for drawing on the map) ----
type Pt = [number, number];
const same = (a: Pt, b: Pt) => a[0] === b[0] && a[1] === b[1];

function stitch(ways: Pt[][]): Pt[][] {
  const pool = ways.map((w) => [...w]);
  const rings: Pt[][] = [];
  while (pool.length) {
    let ring = pool.pop()!;
    let progressed = true;
    while (progressed && !same(ring[0], ring[ring.length - 1])) {
      progressed = false;
      const head = ring[0];
      const tail = ring[ring.length - 1];
      for (let i = 0; i < pool.length; i++) {
        const w = pool[i];
        if (same(w[0], tail)) ring = ring.concat(w.slice(1));
        else if (same(w[w.length - 1], tail)) ring = ring.concat(w.slice(0, -1).reverse());
        else if (same(w[w.length - 1], head)) ring = w.slice(0, -1).concat(ring);
        else if (same(w[0], head)) ring = w.slice(1).reverse().concat(ring);
        else continue;
        pool.splice(i, 1);
        progressed = true;
        break;
      }
    }
    if (!same(ring[0], ring[ring.length - 1])) ring.push(ring[0]);
    rings.push(ring);
  }
  return rings;
}

let boundaryCache: { at: number; geojson: any } | null = null;

export async function getBoundaryGeoJSON() {
  if (boundaryCache && Date.now() - boundaryCache.at < 24 * 3600 * 1000) return boundaryCache.geojson;
  const json = await overpass(BOUNDARY_QUERY);
  const rel = (json.elements ?? []).find((e: any) => e.type === "relation");
  if (!rel) return null;
  const outer: Pt[][] = rel.members
    .filter((m: any) => m.type === "way" && m.role === "outer" && m.geometry?.length)
    .map((m: any) => m.geometry.map((p: any) => [p.lon, p.lat] as Pt));
  if (!outer.length) return null;
  const geojson = {
    type: "FeatureCollection",
    features: stitch(outer).map((ring) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } })),
  };
  boundaryCache = { at: Date.now(), geojson };
  return geojson;
}
