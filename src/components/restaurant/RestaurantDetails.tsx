"use client";

import { Clock, ExternalLink, MapPin, Navigation, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCategory } from "@/lib/categories";
import { formatHours } from "@/lib/hours";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/types/restaurant";
import { photoUrl } from "./RestaurantCard";
import { StatusBadge } from "./StatusBadge";

interface Props {
  restaurant: Restaurant;
  onClose: () => void;
  onMessage: (r: Restaurant) => void;
  className?: string;
}

export function RestaurantDetails({ restaurant: r, onClose, onMessage, className }: Props) {
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`;
  const hoursLines = r.hours?.length ? r.hours.flatMap((h) => formatHours(h)) : [];
  const hasPhotos = r.photos.length > 0;

  return (
    <div className={cn("overflow-hidden bg-white", className)}>
      <div className="relative">
        {hasPhotos ? (
          <div className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {r.photos.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p} src={photoUrl(p, 800)} alt={`${r.name} photo ${i + 1}`} loading="lazy" className="h-44 w-full shrink-0 snap-center object-cover" />
            ))}
          </div>
        ) : (
          <div className="flex h-20 items-center bg-gradient-to-br from-pinka-soft to-pinka-rose/25 px-5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-card" aria-hidden>
              {getCategory(r.category).emoji}
            </span>
          </div>
        )}
        <button
          onClick={onClose}
          aria-label="Close details"
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-pinka-charcoal shadow-card hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pinka-hot"
        >
          <X className="h-4 w-4" />
        </button>
        {r.photos.length > 1 && <span className="absolute bottom-2 right-3 rounded-full bg-black/45 px-2 py-0.5 text-[10px] text-white">Swipe for more photos</span>}
      </div>

      <div className="space-y-3.5 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={r.status} className="whitespace-nowrap" />
            <span className="whitespace-nowrap rounded-full bg-pinka-soft px-2.5 py-1 text-[11px] font-medium text-pinka-deep">{r.categoryLabel}</span>
          </div>
          <h3 className="mt-2.5 break-words font-heading text-xl font-semibold leading-snug text-pinka-charcoal">{r.name}</h3>
        </div>

        <ul className="space-y-2.5 text-sm">
          <li className="flex items-start gap-2.5 text-pinka-gray">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pinka-rose" />
            <span>{r.address}</span>
          </li>

          {r.rating ? (
            <li className="flex items-center gap-2.5 text-pinka-charcoal">
              <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
              <span>
                <b>{r.rating.toFixed(1)}</b>
                {r.reviewCount ? <span className="text-pinka-gray"> ({r.reviewCount} reviews)</span> : null}
              </span>
            </li>
          ) : null}

          <li className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-pinka-rose" />
            {hoursLines.length ? (
              <span className="text-pinka-charcoal">
                {hoursLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </span>
            ) : (
              <span className="text-pinka-gray">Hours aren't listed here yet. Tap Google Maps below to check.</span>
            )}
          </li>
        </ul>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button asChild variant="outline" size="sm" className="px-3">
            <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="View on Google Maps">
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>Google Maps</span>
            </a>
          </Button>
          <Button asChild variant="outline" size="sm" className="px-3">
            <a href={directions} target="_blank" rel="noopener noreferrer">
              <Navigation className="h-4 w-4 shrink-0" />
              <span>Directions</span>
            </a>
          </Button>
        </div>

        <Button size="lg" className="w-full" onClick={() => onMessage(r)}>
          Send a Message 💗
        </Button>
        <p className="text-center text-[11px] leading-snug text-pinka-gray">Data © OpenStreetMap contributors. Hours may be outdated; confirm with the restaurant.</p>
      </div>
    </div>
  );
}
