"use client";

import type { Map as LeafletMap } from "leaflet";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { DAPITAN_CENTER, DEFAULT_ZOOM } from "@/lib/map-config";

const btn =
  "grid h-10 w-10 place-items-center bg-white text-pinka-deep transition-colors hover:bg-pinka-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pinka-hot";

export function MapControls({ map }: { map: LeafletMap | null }) {
  if (!map) return null;
  return (
    <div className="absolute bottom-6 right-4 z-[500] flex flex-col gap-2">
      <div className="overflow-hidden rounded-2xl border border-pinka-rose/30 shadow-card">
        <button className={btn} aria-label="Zoom in" onClick={() => map.zoomIn()}>
          <Plus className="h-4 w-4" />
        </button>
        <div className="h-px bg-pinka-rose/20" />
        <button className={btn} aria-label="Zoom out" onClick={() => map.zoomOut()}>
          <Minus className="h-4 w-4" />
        </button>
      </div>
      <button className={`${btn} rounded-2xl border border-pinka-rose/30 shadow-card`} aria-label="Recenter on Dapitan City" onClick={() => map.setView(DAPITAN_CENTER, DEFAULT_ZOOM)}>
        <LocateFixed className="h-4 w-4" />
      </button>
    </div>
  );
}