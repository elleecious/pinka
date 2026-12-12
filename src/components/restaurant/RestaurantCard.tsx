import { MapPin, Star, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/types/restaurant";
import { StatusBadge } from "./StatusBadge";

export function photoUrl(name: string, w = 600) {
  return name;
}

interface Props {
  restaurant: Restaurant;
  selected?: boolean;
  compact?: boolean;
  onView: (id: string) => void;
}

export function RestaurantCard({ restaurant: r, selected, compact, onView }: Props) {
  return (
    <article
      className={cn(
        "group overflow-hidden min-w-0 rounded-3xl border bg-white shadow-card transition-shadow hover:shadow-soft",
        selected ? "border-pinka-hot ring-2 ring-pinka-hot/30" : "border-pinka-rose/15",
        compact && "flex"
      )}
    >
      <div className={cn("relative bg-pinka-soft", compact ? "w-24 shrink-0" : "aspect-[4/3]")}>
        {r.photos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl(r.photos[0], compact ? 300 : 600)} alt={r.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-pinka-rose/60">
            <UtensilsCrossed className="h-8 w-8" />
          </div>
        )}
        {!compact && <StatusBadge status={r.status} className="absolute left-3 top-3 bg-white/95 shadow-card" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <div className="min-w-0">
          <h3 className="truncate font-heading font-semibold text-pinka-charcoal">{r.name}</h3>
          <p className="text-xs text-pinka-hot">{r.categoryLabel}</p>
        </div>
        <p className="flex items-start gap-1.5 text-xs text-pinka-gray">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-2">{r.address}</span>
        </p>
        <div className={cn("mt-auto pt-1", compact ? "space-y-2" : "flex items-center justify-between gap-2")}>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {r.rating ? (
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-pinka-charcoal">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {r.rating.toFixed(1)}
                {r.reviewCount ? <span className="text-xs font-normal text-pinka-gray">({r.reviewCount})</span> : null}
              </span>
            ) : (
              <span className="whitespace-nowrap text-xs text-pinka-gray">No rating yet</span>
            )}
            {compact && <StatusBadge status={r.status} />}
          </div>
          <Button size="sm" variant="soft" className={compact ? "w-full" : ""} onClick={() => onView(r.id)}>
            View Restaurant
          </Button>
        </div>
      </div>
    </article>
  );
}
