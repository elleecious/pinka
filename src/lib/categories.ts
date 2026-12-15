import type { CategoryId } from "@/types/restaurant";

export interface CategoryDef {
  id: CategoryId;
  label: string;
  emoji: string;
  /** Name keywords (lowercase) used to classify a place */
  keywords: string[];
  /** Google place types that map to this category */
  types: string[];
  /** Text Search query used during discovery */
  query?: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: "filipino", label: "Filipino Food", emoji: "🍚", keywords: ["carinderia", "carenderia", "karinderya", "turo-turo", "lutong bahay", "filipino", "pinoy", "sizzling", "kainan", "kan-anan", "sud-an", "sinigang", "humba", "pochero", "balbacua"], types: [], query: "Filipino restaurant carinderia Dapitan City" },
  { id: "chinese", label: "Chinese", emoji: "🥢", keywords: ["chinese", "dumplings", "dimsum", "siopao", "chaofan", "wanton"], types: ["chinese_restaurant"], query: "Chinese restaurant in Dapitan City" },
  { id: "korean", label: "Korean", emoji: "🥩", keywords: ["korean", "samgyup", "samgyupsal", "kbbq", "ramyun", "bibimbap", "kimchi", "tteokbokki"], types: ["korean_restaurant"], query: "Korean restaurant samgyupsal Dapitan City" },
  { id: "japanese", label: "Japanese", emoji: "🍜", keywords: ["japanese", "ramen", "sushi", "takoyaki", "tonkatsu", "teriyaki", "donburi", "bento"], types: ["japanese_restaurant", "ramen_restaurant", "sushi_restaurant"], query: "Japanese restaurant ramen Dapitan City" },
  { id: "fast_food", label: "Fast Food", emoji: "🍟", keywords: ["jollibee", "mcdonald", "chowking", "greenwich", "mang inasal", "kfc", "burger king", "shakey"], types: ["fast_food_restaurant"], query: "fast food Dapitan City" },
  { id: "burgers", label: "Burgers", emoji: "🍔", keywords: ["burger", "burgers"], types: ["hamburger_restaurant"], query: "burger Dapitan City" },
  { id: "pizza", label: "Pizza", emoji: "🍕", keywords: ["pizza", "pizzeria"], types: ["pizza_restaurant"], query: "pizza Dapitan City" },
  { id: "chicken", label: "Chicken", emoji: "🍗", keywords: ["chicken", "manok", "wings", "fried chicken", "inasal", "unli wings"], types: [], query: "chicken restaurant Dapitan City" },
  { id: "lechon", label: "Lechon", emoji: "🐖", keywords: ["lechon", "litson", "andok", "baliwag", "chooks", "sr pedro"], types: [], query: "lechon manok liempo Dapitan City" },
  { id: "barbecue", label: "Barbecue", emoji: "🍖", keywords: ["bbq", "barbecue", "barbeque", "ihaw", "inihaw", "ihawan", "grill", "grilled", "liempo", "isaw", "skewers", "sugba", "sinugba", "tinuhog"], types: ["barbecue_restaurant"], query: "barbecue grill ihawan Dapitan City" },
  { id: "seafood", label: "Seafood", emoji: "🦐", keywords: ["seafood", "isda", "fish", "shrimp", "crab", "kinilaw", "sutukil", "tinola", "pasayan", "alimango", "bangus", "tuna"], types: ["seafood_restaurant"], query: "seafood restaurant Dapitan City" },
  { id: "noodles", label: "Noodles & Pares", emoji: "🍲", keywords: ["batchoy", "lomi", "mami", "pares", "goto", "lugaw", "bulalo", "pancit", "panciteria", "bihon", "canton", "noodle", "noodles"], types: ["noodle_shop"], query: "batchoy pares lomi pancit Dapitan City" },
  { id: "silog", label: "Silog", emoji: "🍳", keywords: ["silog", "tapsilog", "tocilog", "longsilog", "bangsilog", "porksilog", "breakfast", "almusal"], types: ["breakfast_restaurant"], query: "silog tapsilog Dapitan City" },
  { id: "milk_tea", label: "Milk Tea", emoji: "🧋", keywords: ["milk tea", "milktea", "boba", "bubble tea", "tea house", "tea shop"], types: [], query: "milk tea shop Dapitan City" },
  { id: "coffee", label: "Coffee", emoji: "☕", keywords: ["coffee", "cafe", "café", "espresso", "kape"], types: ["cafe", "coffee_shop"], query: "coffee shop cafe Dapitan City" },
  { id: "desserts", label: "Desserts", emoji: "🍰", keywords: ["dessert", "bakery", "bakeshop", "cake", "ice cream", "halo-halo", "halo halo", "pastry", "donut"], types: ["bakery", "dessert_shop", "ice_cream_shop", "dessert_restaurant"], query: "desserts bakery ice cream Dapitan City" },
  { id: "snacks", label: "Snacks", emoji: "🥪", keywords: ["snack", "sandwich", "meryenda", "merienda", "siomai", "fries","potatoe","chicken"], types: ["sandwich_shop", "snack_bar"], query: "snacks merienda Dapitan City" },
  { id: "street_food", label: "Street Food", emoji: "🍢", keywords: ["street food", "streetfood", "kwek", "kwek-kwek", "balut", "fishball", "kikiam", "tempura", "tusok"], types: [], query: "street food Dapitan City" },
  { id: "others", label: "Others", emoji: "🍽️", keywords: [], types: [] },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

export function getCategory(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

/** Classify a place using its name first (more specific), then Google place types. */
export function classify(name: string, types: string[] = [], primaryType?: string): CategoryId {
  const n = name.toLowerCase();
  for (const c of CATEGORIES) {
    if (c.keywords.some((k) => n.includes(k))) return c.id;
  }
  const all = [primaryType, ...types].filter(Boolean) as string[];
  for (const c of CATEGORIES) {
    if (c.types.some((t) => all.includes(t))) return c.id;
  }
  return "others";
}
