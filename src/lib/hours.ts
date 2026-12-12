const DAYS: Record<string, string> = { Mo: "Mon", Tu: "Tue", We: "Wed", Th: "Thu", Fr: "Fri", Sa: "Sat", Su: "Sun", PH: "Holidays" };

function to12h(h: number, m: string) {
  if (h === 24 || h === 0) return `12:${m} AM`;
  const ap = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${m} ${ap}`;
}

/** Turns an OpenStreetMap opening_hours string into friendly lines, one per rule. */
export function formatHours(raw: string): string[] {
  const text = raw.trim();
  if (text === "24/7") return ["Open 24 hours, every day"];
  return text
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((rule) =>
      rule
        .replace(/00:00-24:00/g, "open 24 hours")
        .replace(/\bMo-Su\b/g, "Daily")
        .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (d) => DAYS[d])
        .replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h: string, m: string) => to12h(Number(h), m))
        .replace(/\s*-\s*/g, " – ")
        .replace(/,\s*/g, ", ")
        .replace(/\boff\b/gi, "Closed")
        .replace(/\s+/g, " ")
        .trim()
    );
}
