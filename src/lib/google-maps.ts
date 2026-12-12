export const DAPITAN_CENTER = { lat: 8.656, lng: 123.424 };
export const DEFAULT_ZOOM = 12;
// Keeps panning loosely focused on Dapitan.
export const MAP_RESTRICTION = { north: 8.9, south: 8.35, west: 123.15, east: 123.7 };

export const PINK_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#fff1f6" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8a5a70" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#fff7fa" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#f4b6cf" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#ad285f" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#fbdce9" }, { visibility: "on" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#fde0ec" }] },
  { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#a07a8d" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#f8bcd6" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#f4a3c6" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#f2c4da" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#ad285f" }] },
];

async function importAll() {
  await Promise.all([
    google.maps.importLibrary("core"),
    google.maps.importLibrary("maps"),
    google.maps.importLibrary("marker"),
  ]);
}

/** Loads the Maps JavaScript API once (survives hot reloads and React Strict Mode). */
export function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Maps can only load in the browser"));

  const w = window as unknown as { __pinkaMaps?: Promise<void>; __pinkaMapsReady?: () => void };
  if (w.__pinkaMaps) return w.__pinkaMaps;

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) return Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set"));

  w.__pinkaMaps = new Promise<void>((resolve, reject) => {
    const fail = (e: unknown) => {
      w.__pinkaMaps = undefined;
      reject(e);
    };
    const done = () => importAll().then(resolve).catch(fail);

    // Script already on the page (e.g. after a hot reload): don't add it again.
    // Script already on the page (e.g. after a hot reload): don't add it again.
    if (typeof google !== "undefined" && typeof google.maps?.importLibrary === "function") {
      done();
      return;
    }

    w.__pinkaMapsReady = done;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=__pinkaMapsReady`;
    s.async = true;
    s.onerror = () => fail(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
  return w.__pinkaMaps;
}
