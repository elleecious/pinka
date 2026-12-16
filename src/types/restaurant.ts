export type OpenStatus = "open" | "closed" | "temporarily_closed" | "unknown";

export type CategoryId =
  | "filipino"
  | "chinese"
  | "korean"
  | "japanese"
  | "asian"
  | "fast_food"
  | "burgers"
  | "pizza"
  | "chicken"
  | "lechon"
  | "barbecue"
  | "seafood"
  | "noodles"
  | "silog"
  | "milk_tea"
  | "coffee"
  | "desserts"
  | "snacks"
  | "street_food"
  | "others";

export interface Restaurant {
  id: string; // OpenStreetMap element id, e.g. "node/123"
  name: string;
  address: string;
  barangay?: string;
  lat: number;
  lng: number;
  category: CategoryId;
  categoryLabel: string;
  rating?: number;
  reviewCount?: number;
  status: OpenStatus;
  hours?: string[]; // OSM opening_hours string
  photos: string[]; // image URLs (empty for OpenStreetMap data)
  mapsUrl: string;
}

export interface PlacesResponse {
  restaurants: Restaurant[];
  meta: {
    fetchedAt: string;
    count: number;
    source: "openstreetmap";
  };
}
