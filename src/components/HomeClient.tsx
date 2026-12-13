"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, List, Map as MapIcon, Search, SearchX, TriangleAlert } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { LazyMount } from "@/components/map/LazyMount";
import { RestaurantMap } from "@/components/map/RestaurantMap";
import { RestaurantCard, photoUrl } from "@/components/restaurant/RestaurantCard";
import { RestaurantDetails } from "@/components/restaurant/RestaurantDetails";
import { RestaurantFilters } from "@/components/restaurant/RestaurantFilters";
import { Button } from "@/components/ui/button";
import { MessageModal } from "@/components/ui/MessageModal";
import { useDebounce } from "@/hooks/useDebounce";
import { filterRestaurants, useRestaurants } from "@/hooks/useRestaurants";
import { CATEGORIES } from "@/lib/categories";
import { cn, scrollToId } from "@/lib/utils";
import type { CategoryId, Restaurant } from "@/types/restaurant";

type View = "map" | "list";

function Skeletons({ n = 6 }: { n?: number }) {
  return (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-3xl bg-pinka-soft" />
      ))}
    </>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="col-span-full grid place-items-center rounded-3xl border border-dashed border-pinka-rose/40 bg-white px-6 py-14 text-center">
      <SearchX className="mb-3 h-9 w-9 text-pinka-rose" />
      <p className="font-heading font-semibold text-pinka-charcoal">No restaurants match yet</p>
      <p className="mt-1 max-w-xs text-sm text-pinka-gray">Try a different search, pick another category, or turn off Open Now.</p>
      <Button variant="outline" size="sm" className="mt-4" onClick={onReset}>Clear filters</Button>
    </div>
  );
}

export function HomeClient() {
  const { restaurants, meta, loading, error, refetch } = useRestaurants();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [openNow, setOpenNow] = useState(false);
  const [view, setView] = useState<View>("map");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messageFor, setMessageFor] = useState<Restaurant | null>(null);

  const debounced = useDebounce(query, 300);
  const filtered = useMemo(() => filterRestaurants(restaurants, { query: debounced, category, openNow }), [restaurants, debounced, category, openNow]);
  const selected = useMemo(() => restaurants.find((r) => r.id === selectedId) ?? null, [restaurants, selectedId]);
  const openCount = useMemo(() => restaurants.filter((r) => r.status === "open").length, [restaurants]);
  const featured = useMemo(() => restaurants.slice(0, 6), [restaurants]);
  const heroPhotos = featured.filter((r) => r.photos.length).slice(0, 3);

  // Navbar anchors choose the explorer view.
  useEffect(() => {
    const sync = () => {
      if (location.hash === "#explore") setView("list");
      if (location.hash === "#map") setView("map");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // Drop the selection if filtering hides it.
  useEffect(() => {
    if (selectedId && !filtered.some((r) => r.id === selectedId)) setSelectedId(null);
  }, [filtered, selectedId]);

  function reset() {
    setQuery("");
    setCategory("all");
    setOpenNow(false);
  }
  function viewRestaurant(id: string) {
    setSelectedId(id);
    setView("map");
    scrollToId("map");
  }
  function pickCategory(c: CategoryId) {
    setCategory(c);
    setView("list");
    scrollToId("explore");
  }

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section id="home" className="relative overflow-hidden scroll-mt-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-pinka-soft" aria-hidden />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-pinka-rose/10" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
            <div className="animate-rise">
              <h1 className="text-4xl font-bold leading-tight text-pinka-charcoal sm:text-5xl">What Are You Craving Today, Baby?</h1>
              <p className="mt-4 max-w-md text-pinka-gray">Find something yummy, explore your favorite spots, and let's pick your next favorite meal around Dapitan City and I will order it for you 💗</p>
              <form
                className="mt-6 flex max-w-md items-center gap-2 rounded-full border border-pinka-rose/30 bg-white p-1.5 shadow-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  setView("list");
                  scrollToId("explore");
                }}
              >
                <Search className="ml-3 h-4 w-4 shrink-0 text-pinka-gray" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search restaurants or food" aria-label="Search restaurants" className="min-w-0 flex-1 bg-transparent py-2 text-sm placeholder:text-pinka-gray focus:outline-none" />
                <Button type="submit" size="sm">Search</Button>
              </form>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button size="lg" onClick={() => { setView("list"); scrollToId("explore"); }}>Explore Restaurants</Button>
                <Button size="lg" variant="outline" onClick={() => { setView("map"); scrollToId("map"); }}>
                  <MapIcon className="h-4 w-4" /> Explore Map
                </Button>
              </div>
            </div>

            <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-3" aria-hidden={heroPhotos.length === 0}>
              {heroPhotos.length >= 3 ? (
                <>
                  {/* eslint-disable @next/next/no-img-element */}
                  <img src={photoUrl(heroPhotos[0].photos[0], 600)} alt={heroPhotos[0].name} className="row-span-2 h-full min-h-[280px] w-full rounded-[2rem] object-cover shadow-soft" />
                  <img src={photoUrl(heroPhotos[1].photos[0], 500)} alt={heroPhotos[1].name} className="h-36 w-full rounded-[2rem] object-cover shadow-soft" />
                  <img src={photoUrl(heroPhotos[2].photos[0], 500)} alt={heroPhotos[2].name} className="h-36 w-full rounded-[2rem] object-cover shadow-soft" />
                  {/* eslint-enable @next/next/no-img-element */}
                </>
              ) : (
                <div className="col-span-2 grid h-72 place-items-center rounded-[2rem] bg-gradient-to-br from-pinka-soft to-pinka-rose/30 text-7xl shadow-soft">🍜🧋🍰</div>
              )}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-2xl font-semibold">Browse by craving</h2>
          <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {CATEGORIES.map((c) => (
              <button key={c.id} onClick={() => pickCategory(c.id)} className="group flex flex-col items-center gap-1.5 rounded-3xl border border-pinka-rose/15 bg-white px-2 py-4 shadow-card transition-colors hover:border-pinka-rose hover:bg-pinka-soft">
                <span className="text-2xl">{c.emoji}</span>
                <span className="text-center text-xs font-medium text-pinka-charcoal">{c.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Featured */}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold">Featured restaurants</h2>
            <Button variant="ghost" size="sm" onClick={() => { setView("list"); scrollToId("explore"); }}>
              See all <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? <Skeletons /> : error ? (
              <div className="col-span-full flex flex-col items-center rounded-3xl bg-white p-10 text-center shadow-card">
                <TriangleAlert className="mb-2 h-8 w-8 text-pinka-hot" />
                <p className="font-medium">We couldn't load restaurants</p>
                <p className="mt-1 text-sm text-pinka-gray">{error}</p>
                <Button className="mt-4" size="sm" onClick={refetch}>Try again</Button>
              </div>
            ) : featured.length ? (
              featured.map((r) => <RestaurantCard key={r.id} restaurant={r} onView={viewRestaurant} />)
            ) : (
              <p className="col-span-full text-sm text-pinka-gray">No restaurants to feature yet.</p>
            )}
          </div>
        </section>

        {/* Map preview */}
        <section className="bg-white py-14">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 md:grid-cols-5">
            <div className="md:col-span-2">
              <h2 className="text-3xl font-semibold">Explore Dapitan on the Map</h2>
              <p className="mt-3 text-pinka-gray">Find restaurants around the city and discover which ones are open right now.</p>
              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-pinka-soft px-4 py-2 text-sm font-medium text-pinka-deep">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                {loading ? "Checking what's open…" : `${openCount} ${openCount === 1 ? "restaurant is" : "restaurants are"} open right now`}
              </p>
              <div className="mt-5">
                <Button size="lg" onClick={() => { setView("map"); scrollToId("map"); }}>Explore Full Map</Button>
              </div>
            </div>
            <LazyMount className="h-72 overflow-hidden rounded-[2rem] shadow-soft md:col-span-3 md:h-80">
              <RestaurantMap preview restaurants={restaurants} selectedId={null} onSelect={viewRestaurant} className="h-full w-full" />
            </LazyMount>
          </div>
        </section>

        {/* Explorer */}
        <section className="mx-auto max-w-6xl scroll-mt-16 px-4 py-14" id="explore">
          <h2 className="text-2xl font-semibold">Find a place to eat</h2>
          <RestaurantFilters className="mt-5" query={query} onQuery={setQuery} category={category} onCategory={setCategory} openNow={openNow} onOpenNow={setOpenNow} />

          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm text-pinka-gray" aria-live="polite">
              {loading ? "Loading restaurants…" : `${filtered.length} ${filtered.length === 1 ? "place" : "places"} found`}
              {meta && !loading ? " · From OpenStreetMap, so some places may be missing" : ""}
            </p>
            <div className="inline-flex rounded-full border border-pinka-rose/30 bg-white p-1" role="group" aria-label="View">
              {(["map", "list"] as View[]).map((v) => (
                <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors", view === v ? "bg-pinka-rose text-white" : "text-pinka-deep hover:bg-pinka-soft")}>
                  {v === "map" ? <MapIcon className="h-4 w-4" /> : <List className="h-4 w-4" />}
                  {v === "map" ? "Map" : "List"}
                </button>
              ))}
            </div>
          </div>

          {view === "list" ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {loading ? <Skeletons /> : filtered.length ? filtered.map((r) => <RestaurantCard key={r.id} restaurant={r} selected={r.id === selectedId} onView={viewRestaurant} />) : <EmptyState onReset={reset} />}
            </div>
          ) : (
            <div id="map" className="mt-5 grid scroll-mt-20 gap-4 lg:grid-cols-[360px_1fr]">
              <div className="order-2 max-h-[640px] space-y-3 overflow-y-auto pr-1 lg:order-1">
                {loading ? <Skeletons n={3} /> : filtered.length ? filtered.map((r) => <RestaurantCard key={r.id} compact restaurant={r} selected={r.id === selectedId} onView={viewRestaurant} />) : <EmptyState onReset={reset} />}
              </div>
              <div className="relative order-1 h-[60vh] min-h-[380px] overflow-hidden rounded-[2rem] shadow-soft lg:order-2 lg:h-[640px]">
                <RestaurantMap restaurants={filtered} selectedId={selectedId} onSelect={setSelectedId} fitToResults className="h-full w-full" />
                {selected && (
                  <div className="absolute right-4 top-4 z-20 hidden w-[360px] max-h-[calc(100%-2rem)] overflow-y-auto rounded-3xl shadow-soft md:block">
                    <RestaurantDetails restaurant={selected} onClose={() => setSelectedId(null)} onMessage={setMessageFor} />
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* About */}
        <section id="about" className="scroll-mt-16 bg-pinka-soft/60 py-14">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-2xl font-semibold">About Pinka</h2>
            <p className="mt-3 text-pinka-gray">
              Pinka is a food finder made just for Dapitan City. It shows real restaurants, cafés, and food stops on a Google map, along with whether they're open right now, using community-maintained OpenStreetMap data. It's for discovering and asking questions only: Pinka doesn't take orders or handle delivery or payments.
            </p>
          </div>
        </section>
      </main>
      <Footer />

      {/* Mobile bottom sheet */}
      {selected && view === "map" && (
        <div className="fixed inset-x-0 bottom-0 z-40 max-h-[78vh] animate-sheet overflow-y-auto rounded-t-3xl shadow-[0_-12px_40px_-12px_rgba(173,40,95,0.35)] md:hidden">
          <RestaurantDetails restaurant={selected} onClose={() => setSelectedId(null)} onMessage={setMessageFor} />
        </div>
      )}
      <MessageModal restaurant={messageFor} onOpenChange={(o) => !o && setMessageFor(null)} />
    </>
  );
}
