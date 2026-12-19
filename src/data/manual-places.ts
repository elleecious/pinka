import type { CategoryId } from "@/types/restaurant";

export interface ManualPlace {
  name: string;
  lat: number;
  lng: number;
  category: CategoryId;
  address?: string;
  barangay?: string;
  /** OpenStreetMap opening_hours format, e.g. "Mo-Su 08:00-21:00" or "24/7". Leave out if unknown. */
  hours?: string;
}

/**
 * Places that are missing from OpenStreetMap entirely. They appear in Pinka like any other place.
 * Get the coordinates by right-clicking the exact spot on openstreetmap.org → "Show address".
 * Confirm the hours with the place itself. If a place is later added to OpenStreetMap with the
 * same name, the OpenStreetMap version is used and this entry is skipped (no duplicates).
 */
export const MANUAL_PLACES: ManualPlace[] = [
  {
    name: "Aplaya Vida",
    lat: 8.6452724,
    lng: 123.4129122,
    category: "coffee",
    address: "Sunset Boulevard",
    barangay: "Dawo",
    hours: "Mo-Su 08:00-21:00",
  },
  {
    name: "Chow Bai - Asian Gastronomy",
    lat: 8.6468276,
    lng: 123.4139394,
    category: "chinese",
    address: "Glorious Fantasyland Complex, Sunset Boulevard",
    barangay: "Dawo",
    hours: "Tu-Su 11:00-15:00,17:00-22:00; Mo off",
  },
  {
    name: "Triple A Inasal - Dapitan",
    lat: 8.6440822,
    lng: 123.4098559,
    category: "chicken",
    address: "Kamalig Beach Resort, Sunset Boulevard",
    barangay: "Dawo",
  },
  {
    name: "Indang's Lechon House",
    lat: 8.6397997,
    lng: 123.4147322,
    category: "filipino",
    address: "Junction Polo-Dapitan Park National Road",
    barangay: "Dawo",
  },
  {
    name: "Lawaan Cafe and Restaurant",
    lat: 8.6426507,
    lng: 123.4183286,
    category: "coffee",
    address: "Lawaan, National Highway",
    barangay: "Banonong",
  },
  {
    name: "7 Dwarves Cafe",
    lat: 8.645257,
    lng: 123.4117761,
    category: "coffee",
    address: "J. Carreon Road",
    barangay: "Dawo",
    hours: "Mo-Tu 15:00-23:00; We-Su 07:00-23:00",
  },
  {
    name: "Yeobo JJI Korean Food House - Dapitan City",
    lat: 8.6415535,
    lng: 123.4145045,
    category: "others",
    address: "Road 31 Lawaan",
    barangay: "Dawo",
    hours: "Mo-Su 10:00-22:00",
  },
  {
    name: "Meryanas Cafe",
    lat: 8.6394351,
    lng: 123.4123155,
    category: "coffee",
    address: "Lawaan",
    barangay: "Banonong",
    hours: "Mo-Su 11:00-22:00",
  },
  {
    name: "Alberto's Pizza",
    lat: 8.6513038,
    lng: 123.4152607,
    category: "pizza",
    address: "Dawo Highway",
    barangay: "Dawo",
    hours: "Mo-Su 08:00-23:00",
  },
  {
    name: "Katsila Grill",
    lat: 8.651642,
    lng: 123.4152607, // same longitude as Alberto's Pizza: please double-check this pin
    category: "barbecue",
    address: "026 Leonor Rivera St",
    barangay: "Dawo",
    hours: "Mo-Su 08:00-23:00", // same as Alberto's Pizza: please double-check
  },
  {
    name: "Peaches and Cream",
    lat: 8.6479157,
    lng: 123.4155238,
    category: "filipino",
    address: "Glorious Fantasyland Complex, Sunset Boulevard",
    barangay: "Dawo",
    hours: "Mo-Su 10:00-22:00",
  },
  {
    name: "Tita Norma Cafe",
    lat: 8.6533243,
    lng: 123.4243184,
    category: "filipino",
    address: "POPOLO'S COMMERCIAL CENTER, Mi Retiro St",
    barangay: "Dawo",
    hours: "Mo-Sat 10:00-18:30; Su off",
  },
  {
    name: "Lorenzo's",
    lat: 8.6555421,
    lng: 123.421075,
    category: "filipino",
    address: "Guading Adasa St",
    barangay: "Dawo",
  },
  {
    name: "SubzerO Food and Beverage House",
    lat: 8.6612844,
    lng: 123.4226919,
    category: "filipino",
    address: "Hospicio Ochotorena St",
    barangay: "Bagting",
    hours: "Mo 08:00-17:00; Tu-Fr 08:00-24:00; Sa 08:00-03:00; Su 17:00-24:00",
  },
  {
    name: "Bookxpresso Cafe Bookstore",
    lat: 8.6607979,
    lng: 123.4240826,
    category: "coffee",
    address: "Jose Rizal Ave",
    barangay: "Cawa-Cawa",
    hours: "Mo-Th 10:00-21:00; Fr 13:00-22:00; Sa off; Su 13:00-21:00",
  },
  {
    name: "Love-Eat Diner",
    lat: 8.6596899,
    lng: 123.4195927,
    category: "filipino",
    address: "175 Junction Polo-Dapitan Park National Rd",
    barangay: "Sta. Cruz",
    hours: "Mo-Su 06:00-22:00",
  },
  {
    name: "Mash'd",
    lat: 8.6598193,
    lng: 123.4226313,
    category: "snacks",
    address: "Andres Bonifacio Ave",
    barangay: "Bagting",
    hours: "Mo-Su 12:00-19:00",
  },
  {
    name: "CheCha Milk Tea",
    lat: 8.5795151,
    lng: 123.4209148,
    category: "milk_tea",
    address: "Barcelona - San Nicolas - Aseniero Barangay Rd",
    barangay: "Barcelona",
    hours: "Su-Th 09:00-20:30; Sa off;",
  },
  {
    name: "CAON Cafe & Bistro",
    lat: 8.6155224,
    lng: 123.417184,
    category: "asian",
    address: "Dipolog - Orquieta National Highway",
    barangay: "Sulangon",
    hours: "Mo-Su 09:00-21:00",
  },
  {
    name: "Igop's Cafe",
    lat: 8.7142436,
    lng: 123.3804519,
    category: "coffee",
    address: "National Highway",
    barangay: "Canlucani",
    hours: "Mo-Su 16:00-23:30",
  },
  {
    name: "Taguilon Bay Suites & Restaurant",
    lat: 8.7074941,
    lng: 123.4025821,
    category: "filipino",
    address: "National Highway",
    barangay: "Taguilon",
    hours: "Mo-Su 10:00-21:00",
  },
  {
    name: "K2M Kryzcel Kitchenette",
    lat: 8.6308502,
    lng: 123.408895,
    category: "filipino",
    address: "Dipolog - Orquieta National Highway",
    barangay: "Polo",
    hours: "Mo-Sa 06:00-19:00; Su off",
  },
  {
    name: "HAPITANAN II",
    lat: 8.631603,
    lng: 123.4102282,
    category: "filipino",
    address: "Junction Polo-Dapitan Park National Rd",
    barangay: "Polo",
  },
  {
    name: "Jolibee Dapitan City",
    lat: 8.6302298,
    lng: 123.4095945,
    category: "fast_food",
    address: "1430 Dipolog - Oroquieta National Rd",
    barangay: "Polo",
    hours: "Mo-Su Open 24 hours",
  },
  {
    name: "Minute Burger - Polo, Dapitan",
    lat: 8.6314242,
    lng: 123.4094033,
    category: "burgers",
    address: "Junction Polo-Dapitan Park National Rd",
    barangay: "Polo",
    hours: "Mo-Su 07:00-23:30",
  },
  {
    name: "Minute Burger Dapitan City",
    lat: 8.6604775,
    lng: 123.4239771,
    category: "burgers",
    address: "Jose Rizal Ave",
    barangay: "Bagting",
    hours: "Mo-Su Open 24 hours",
  },
];

/**
 * Fix the category of a place that OpenStreetMap or Pinka got wrong.
 * Key: the place name as shown in Pinka, in lowercase. Value: a category id:
 * filipino, fast_food, burgers, pizza, chicken, seafood, milk_tea, coffee, desserts, snacks, street_food, others
 */
export const CATEGORY_OVERRIDES: Record<string, CategoryId> = {
  "balay coffee shop": "coffee",
  "jjs carenderia": "filipino",
};