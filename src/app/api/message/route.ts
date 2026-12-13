import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r/g, "").trim().slice(0, max) : "");

/** Free, unofficial WhatsApp delivery to your own number via CallMeBot (optional). */
async function sendWhatsApp(text: string) {
  const phone = process.env.CALLMEBOT_PHONE?.replace(/\D/g, "");
  const apikey = process.env.CALLMEBOT_APIKEY;
  if (!phone || !apikey) return false;
  try {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apikey)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Email via Resend's REST API (free tier). */
async function sendEmail(subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.MESSAGE_TO_EMAIL;
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MESSAGE_FROM_EMAIL ?? "Pinka <onboarding@resend.dev>", to: [to], subject, text }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) console.error("[message] Resend:", res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (e) {
    console.error("[message] Resend:", (e as Error).message);
    return false;
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`msg:${ip}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "rate_limited", message: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  if (!body || clean(body.website, 50)) return NextResponse.json({ ok: true }); // honeypot: silently drop bots

  const name = clean(body.name, 80);
  const message = clean(body.message, 1000);
  const restaurant = clean(body.restaurantName, 150);
  const address = clean(body.address, 250);
  const mapsUrl = clean(body.mapsUrl, 400);
  const place = restaurant.replace(/[\r\n]/g, " ");
  if (name.length < 2 || message.length < 3 || !restaurant) {
    return NextResponse.json({ error: "invalid", message: "Please fill in your name and message." }, { status: 400 });
  }

  const first_name = name.split(" ")[0];
  const text = [
    `💗 Your girlfriend is craving something yummy!`,
    "",
    `🍽️ Restaurant: ${restaurant}`,
    `📍 Address: ${address}`,
    `🗺️ Google Maps: ${mapsUrl}`,
    "",
    `From: Your girlfriend`,
    "",
    "Her message:",
    message,
    "",
    `Sender Name: ${name}`
  ].join("\n");

  // WhatsApp first; if it isn't set up or fails, fall back to email.
  if (await sendWhatsApp(text)) return NextResponse.json({ ok: true, via: "whatsapp" });
  if (await sendEmail(`💗 Your girlfriend is craving ${place}, take her there or order online via Grab or FoodPanda? 🍽️`, text)) return NextResponse.json({ ok: true, via: "email" });

  return NextResponse.json({ error: "undelivered", message: "We couldn't send it automatically." }, { status: 503 });
}