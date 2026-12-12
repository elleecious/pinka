import type { Restaurant } from "@/types/restaurant";

export function sanitizeNumber(n?: string) {
  return (n ?? "").replace(/\D/g, "");
}

export function buildWhatsAppMessage(r: Restaurant, name: string, message: string) {
  const first = name.trim().split(" ")[0];
  return [
    `Hi love! 💗 It's ${first}, and I'm craving something yummy 🍽️`,
    "",
    `Restaurant: ${r.name}`,
    `Address: ${r.address}`,
    `Google Maps: ${r.mapsUrl}`,
    "",
    "My message:",
    message.trim(),
  ].join("\n");
}

/** wa.me works on mobile (opens the app) and desktop (opens WhatsApp Web / Desktop). */
export function buildWhatsAppUrl(number: string, text: string) {
  return `https://wa.me/${sanitizeNumber(number)}?text=${encodeURIComponent(text)}`;
}