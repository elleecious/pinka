"use client";

import { useEffect, useRef, useState } from "react";
import { MapPinOff } from "lucide-react";
import { DAPITAN_CENTER, DEFAULT_ZOOM, loadGoogleMaps, MAP_RESTRICTION, PINK_MAP_STYLES } from "@/lib/google-maps";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/types/restaurant";
import { MapControls } from "./MapControls";
import { buildMarkerIcon, statusText } from "./RestaurantMarker";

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
  const markers = useRef(new Map<string, google.maps.Marker>());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps()
      .then(() => {
        if (cancelled || !el.current) return;
        const m = new google.maps.Map(el.current, {
          center: DAPITAN_CENTER,
          zoom: DEFAULT_ZOOM,
          styles: PINK_MAP_STYLES,
          disableDefaultUI: true,
          clickableIcons: false,
          gestureHandling: preview ? "cooperative" : "greedy",
          restriction: { latLngBounds: MAP_RESTRICTION, strictBounds: false },
          minZoom: 10,
        });
        // Draw the real city boundary from OpenStreetMap when available.
        fetch("/api/boundary")
          .then((r) => (r.ok ? r.json() : null))
          .then((geo) => {
            if (!geo || cancelled) return;
            m.data.addGeoJson(geo);
            m.data.setStyle({ fillColor: "#E85D9E", fillOpacity: 0.06, strokeColor: "#D63384", strokeWeight: 2, clickable: false });
          })
          .catch(() => {});
        setMap(m);
      })
      .catch((e: Error) => setError(e.message));
    const current = markers.current;
    return () => {
      cancelled = true;
      current.forEach((mk) => mk.setMap(null));
      current.clear();
    };
  }, [preview]);

  // Sync markers with the filtered restaurant list.
  useEffect(() => {
    if (!map) return;
    const next = new Set(restaurants.map((r) => r.id));
    markers.current.forEach((mk, id) => {
      if (!next.has(id)) {
        mk.setMap(null);
        markers.current.delete(id);
      }
    });
    for (const r of restaurants) {
      if (markers.current.has(r.id)) continue;
      const mk = new google.maps.Marker({
        map,
        position: { lat: r.lat, lng: r.lng },
        title: `${r.name} — ${statusText(r.status)}`,
        icon: buildMarkerIcon(r.status, false),
        optimized: false,
      });
      mk.addListener("click", () => onSelectRef.current(r.id));
      markers.current.set(r.id, mk);
    }

    if (fitToResults && restaurants.length > 0) {
      if (restaurants.length === 1) {
        map.setCenter({ lat: restaurants[0].lat, lng: restaurants[0].lng });
        map.setZoom(16);
      } else {
        const b = new google.maps.LatLngBounds();
        restaurants.forEach((r) => b.extend({ lat: r.lat, lng: r.lng }));
        map.fitBounds(b, 64);
      }
    }
  }, [map, restaurants, fitToResults]);

  // Distinct visual state for the selected marker.
  useEffect(() => {
    if (!map) return;
    const byId = new Map(restaurants.map((r) => [r.id, r]));
    markers.current.forEach((mk, id) => {
      const r = byId.get(id);
      if (!r) return;
      const selected = id === selectedId;
      mk.setIcon(buildMarkerIcon(r.status, selected));
      mk.setZIndex(selected ? 1000 : undefined);
      if (selected) {
        mk.setAnimation(google.maps.Animation.BOUNCE);
        setTimeout(() => mk.setAnimation(null), 700);
        if (!preview) map.panTo(mk.getPosition()!);
      }
    });
  }, [map, selectedId, restaurants, preview]);

  return (
    <div className={cn("relative overflow-hidden bg-pinka-soft", className)}>
      <div ref={el} className="absolute inset-0" role="application" aria-label="Map of restaurants in Dapitan City" />
      {!preview && <MapControls map={map} />}
      {!map && !error && <div className="absolute inset-0 animate-pulse bg-pinka-soft" aria-hidden />}
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-pinka-soft p-6 text-center">
          <div>
            <MapPinOff className="mx-auto mb-2 h-8 w-8 text-pinka-hot" />
            <p className="font-medium text-pinka-charcoal">The map couldn't load</p>
            <p className="mt-1 text-sm text-pinka-gray">Check that NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set and allowed for this site.</p>
          </div>
        </div>
      )}
    </div>
  );
}
