"use client";

import { Search, X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types/restaurant";

interface Props {
  query: string;
  onQuery: (v: string) => void;
  category: CategoryId | "all";
  onCategory: (v: CategoryId | "all") => void;
  openNow: boolean;
  onOpenNow: (v: boolean) => void;
  className?: string;
}

const chip = (active: boolean) =>
  cn(
    "shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pinka-hot",
    active ? "border-pinka-rose bg-pinka-rose text-white" : "border-pinka-rose/25 bg-white text-pinka-deep hover:bg-pinka-soft"
  );

export function RestaurantFilters({ query, onQuery, category, onCategory, openNow, onOpenNow, className }: Props) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-pinka-gray" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search by name, food, or barangay"
          aria-label="Search restaurants"
          className="w-full rounded-full border border-pinka-rose/30 bg-white py-3 pl-11 pr-10 text-sm text-pinka-charcoal placeholder:text-pinka-gray focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pinka-rose"
        />
        {query && (
          <button onClick={() => onQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-pinka-gray hover:bg-pinka-soft">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filters">
        <button className={chip(openNow)} aria-pressed={openNow} onClick={() => onOpenNow(!openNow)}>
          🟢 Open Now
        </button>
        <button className={chip(category === "all")} aria-pressed={category === "all"} onClick={() => onCategory("all")}>
          All Restaurants
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={chip(category === c.id)} aria-pressed={category === c.id} onClick={() => onCategory(c.id)}>
            {c.emoji} {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
