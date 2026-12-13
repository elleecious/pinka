"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import { MapPinOff } from "lucide-react";
import { DAPITAN_CENTER, DEFAULT_ZOOM, MAP_BOUNDS, TILE_ATTRIBUTION, TILE_URL } from "@/lib/map-config";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/types/restaurant";
import { MapControls } from "./MapControls";
import { buildMarkerIcon, statusText } from "./RestaurantMarker";

type LeafletNS = typeof import("leaflet");

interface Props {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Re-fit the viewport to the current results (used by the full explorer). */
  fitToResults?: boolean;
  /** Lighter map for the homepage preview. */
  preview?: boolean;
  className?: string;
}

export function RestaurantMap({ restaurants, selectedId, onSelect, fitToResults, preview, className }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, Marker>());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [ctx, setCtx] = useState<{ L: LeafletNS; map: LeafletMap } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Create the map once (Leaflet needs `window`, so it's imported inside the effect).
  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | null = null;
    let ro: ResizeObserver | null = null;
    const current = markers.current;

    import("leaflet")
      .then((mod) => {
        const L = (mod as unknown as { default?: LeafletNS }).default ?? (mod as LeafletNS);
        if (cancelled || !el.current) return;

        map = L.map(el.current, {
          center: DAPITAN_CENTER,
          zoom: DEFAULT_ZOOM,
          minZoom: 10,
          maxZoom: 19,
          zoomControl: false,
          maxBounds: MAP_BOUNDS,
          maxBoundsViscosity: 0.8,
          scrollWheelZoom: !preview,
          dragging: !(preview && L.Browser.mobile), // keep page scrolling smooth on phones
        });

        L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19, className: "pinka-tiles" }).addTo(map);

        // Draw the real city boundary from OpenStreetMap when available.
        fetch("/api/boundary")
          .then((r) => (r.ok ? r.json() : null))
          .then((geo) => {
            if (!geo || cancelled || !map) return;
            L.geoJSON(geo, { interactive: false, style: { color: "#D63384", weight: 2, fillColor: "#E85D9E", fillOpacity: 0.06 } }).addTo(map);
          })
          .catch(() => {});

        // Keep tiles correct when the container changes size (view toggle, mobile rotation, etc.).
        ro = new ResizeObserver(() => map?.invalidateSize());
        ro.observe(el.current);

        setCtx({ L, map });
      })
      .catch((e: Error) => setError(e.message));

    return () => {
      cancelled = true;
      ro?.disconnect();
      current.clear();
      map?.remove();
      setCtx(null);
    };
  }, [preview]);

  // Sync markers with the filtered restaurant list.
  useEffect(() => {
    if (!ctx) return;
    const { L, map } = ctx;
    const next = new Set(restaurants.map((r) => r.id));
    markers.current.forEach((mk, id) => {
      if (!next.has(id)) {
        mk.remove();
        markers.current.delete(id);
      }
    });
    for (const r of restaurants) {
      if (markers.current.has(r.id)) continue;
      const mk = L.marker([r.lat, r.lng], {
        icon: buildMarkerIcon(L, r.status, false),
        title: `${r.name} — ${statusText(r.status)}`,
        alt: r.name,
        keyboard: true,
      }).addTo(map);
      mk.on("click", () => onSelectRef.current(r.id));
      markers.current.set(r.id, mk);
    }

    if (fitToResults && restaurants.length > 0) {
      if (restaurants.length === 1) {
        map.setView([restaurants[0].lat, restaurants[0].lng], 16);
      } else {
        map.fitBounds(L.latLngBounds(restaurants.map((r) => [r.lat, r.lng] as [number, number])), { padding: [64, 64], maxZoom: 16 });
      }
    }
  }, [ctx, restaurants, fitToResults]);

  // Distinct visual state for the selected marker.
  useEffect(() => {
    if (!ctx) return;
    const { L, map } = ctx;
    const byId = new Map(restaurants.map((r) => [r.id, r]));
    markers.current.forEach((mk, id) => {
      const r = byId.get(id);
      if (!r) return;
      const selected = id === selectedId;
      mk.setIcon(buildMarkerIcon(L, r.status, selected));
      mk.setZIndexOffset(selected ? 1000 : 0);
      if (selected && !preview) map.panTo(mk.getLatLng());
    });
  }, [ctx, selectedId, restaurants, preview]);

  return (
    <div className={cn("relative overflow-hidden bg-pinka-soft", className)}>
      <div ref={el} className="pinka-map absolute inset-0" role="application" aria-label="Map of restaurants in Dapitan City" />
      {!preview && <MapControls map={ctx?.map ?? null} />}
      {!ctx && !error && <div className="absolute inset-0 animate-pulse bg-pinka-soft" aria-hidden />}
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-pinka-soft p-6 text-center">
          <div>
            <MapPinOff className="mx-auto mb-2 h-8 w-8 text-pinka-hot" />
            <p className="font-medium text-pinka-charcoal">The map couldn't load</p>
            <p className="mt-1 text-sm text-pinka-gray">Please check your connection and refresh the page.</p>
          </div>
        </div>
      )}
    </div>
  );
}