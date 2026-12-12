import { NextRequest, NextResponse } from "next/server";
import { CATEGORY_IDS } from "@/lib/categories";
import { discoverRestaurants, PlacesError } from "@/lib/places";
import { rateLimit } from "@/lib/rate-limit";
import type { CategoryId } from "@/types/restaurant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: "rate_limited", message: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  const category = req.nextUrl.searchParams.get("category");
  if (category && !CATEGORY_IDS.includes(category as CategoryId)) {
    return NextResponse.json({ error: "bad_request", message: "Unknown category." }, { status: 400 });
  }

  try {
    const data = await discoverRestaurants((category as CategoryId | null) ?? null);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (err) {
    if (err instanceof PlacesError) {
      const message = "We couldn\'t load restaurants right now. Please try again shortly.";
      console.error("[places]", err.message);
      return NextResponse.json({ error: err.code, message }, { status: err.status });
    }
    console.error("[places]", err);
    return NextResponse.json({ error: "unknown", message: "Something went wrong." }, { status: 500 });
  }
}
