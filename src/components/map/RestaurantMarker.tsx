import type { OpenStatus } from "@/types/restaurant";

type LeafletNS = typeof import("leaflet");

const STYLE: Record<OpenStatus, { fill: string; pill: string; label: string; text: string }> = {
  open: { fill: "#E85D9E", pill: "#16A34A", label: "OPEN", text: "Open now" },
  closed: { fill: "#C9BCC4", pill: "#8A8490", label: "CLOSED", text: "Closed" },
  temporarily_closed: { fill: "#A8A2AB", pill: "#6B6670", label: "TEMP CLOSED", text: "Temporarily closed" },
  unknown: { fill: "#D9D2D8", pill: "#B0A9B3", label: "NO HOURS", text: "Hours unavailable" },
};

export function statusText(s: OpenStatus) {
  return STYLE[s].text;
}

/** Pin icon (SVG) with a status pill underneath. Selected markers are larger, deep-rose, and pulse. */
export function buildMarkerIcon(L: LeafletNS, status: OpenStatus, selected: boolean) {
  const s = STYLE[status];
  const scale = selected ? 1.3 : 0.9;
  const w = 72 * scale;
  const h = 76 * scale;
  const ax = 36 * scale; // anchor x (pin tip)
  const ay = 52 * scale; // anchor y (pin tip)
  const pillW = Math.max(34, s.label.length * 6.4 + 12);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 72 76" style="display:block;overflow:visible">
  <ellipse cx="36" cy="54" rx="${selected ? 9 : 6}" ry="2.5" fill="#AD285F" opacity=".25"/>
  <path d="M36 52C36 52 17 34 17 22a19 19 0 1 1 38 0c0 12-19 30-19 30z" fill="${selected ? "#AD285F" : s.fill}" stroke="#fff" stroke-width="${selected ? 3.5 : 2.5}"/>
  <circle cx="36" cy="22" r="7.5" fill="#fff"/>
  <circle cx="36" cy="22" r="3.5" fill="${selected ? "#AD285F" : s.fill}"/>
  <rect x="${36 - pillW / 2}" y="58" width="${pillW}" height="14" rx="7" fill="${s.pill}" stroke="#fff" stroke-width="1.5"/>
  <text x="36" y="68" text-anchor="middle" font-family="Poppins,Inter,Arial,sans-serif" font-size="8" font-weight="700" fill="#fff">${s.label}</text>
</svg>`;

  const ping = selected
    ? `<span class="pointer-events-none absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-pinka-rose/40" style="left:${ax}px;top:${ay}px"></span>`
    : "";

  return L.divIcon({
    html: `<div style="position:relative;width:${w}px;height:${h}px">${ping}${svg}</div>`,
    className: "pinka-marker",
    iconSize: [w, h],
    iconAnchor: [ax, ay],
  });
}