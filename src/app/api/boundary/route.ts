import { NextResponse } from "next/server";
import { getBoundaryGeoJSON } from "@/lib/places";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const geojson = await getBoundaryGeoJSON();
    if (!geojson) return new NextResponse(null, { status: 404 });
    return NextResponse.json(geojson, { headers: { "Cache-Control": "public, s-maxage=86400" } });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
