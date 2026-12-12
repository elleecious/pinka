"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { CategoryId, PlacesResponse, Restaurant } from "@/types/restaurant";

export interface RestaurantFilter {
  query: string;
  category: CategoryId | "all";
  openNow: boolean;
}

export function filterRestaurants(list: Restaurant[], f: RestaurantFilter): Restaurant[] {
  const q = f.query.trim().toLowerCase();
  return list.filter((r) => {
    if (f.openNow && r.status !== "open") return false; // unknown/temporarily closed never count as open
    if (f.category !== "all" && r.category !== f.category) return false;
    if (!q) return true;
    return [r.name, r.categoryLabel, r.address, r.barangay ?? ""].some((s) => s.toLowerCase().includes(q));
  });
}

// One in-flight request shared by every component that calls the hook.
let inflight: Promise<PlacesResponse> | null = null;

async function load(): Promise<PlacesResponse> {
  if (!inflight) {
    inflight = fetch("/api/places")
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json?.message ?? "Couldn't load restaurants.");
        return json as PlacesResponse;
      })
      .finally(() => {
        setTimeout(() => (inflight = null), 0);
      });
  }
  return inflight;
}

export function useRestaurants() {
  const [data, setData] = useState<PlacesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    load()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const restaurants = useMemo(() => data?.restaurants ?? [], [data]);
  return { restaurants, meta: data?.meta ?? null, loading, error, refetch };
}
