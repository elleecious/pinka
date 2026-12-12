import { cn } from "@/lib/utils";
import type { OpenStatus } from "@/types/restaurant";

const MAP: Record<OpenStatus, { label: string; cls: string; dot: string }> = {
  open: { label: "OPEN NOW", cls: "bg-green-50 text-green-700 whitespace-nowrap", dot: "bg-green-500" },
  closed: { label: "CLOSED", cls: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  temporarily_closed: { label: "TEMPORARILY CLOSED", cls: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  unknown: { label: "HOURS UNAVAILABLE", cls: "bg-pinka-soft text-pinka-gray", dot: "bg-pinka-gray/60" },
};

export function StatusBadge({ status, className }: { status: OpenStatus; className?: string }) {
  const s = MAP[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide", s.cls, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}
