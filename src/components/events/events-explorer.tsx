"use client";

import { CalendarPlus, ChevronLeft, ChevronRight, MapPin, Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApiQuery } from "@/hooks/use-api-query";
import { api } from "@/lib/api";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { EventCard } from "./event-card";
import { EventGridSkeleton } from "./event-card-skeleton";

const PAGE_SIZE = 9;

/**
 * Lists upcoming events with search, category and location filters.
 * Filters live in the URL (?search=&category=&location=&page=) so results can
 * be shared, bookmarked and survive a refresh.
 */
export function EventsExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const location = searchParams.get("location") ?? "";
  const rawCategory = searchParams.get("category") ?? "all";
  const category = (EVENT_CATEGORIES as readonly string[]).includes(rawCategory) ? rawCategory : "all";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [locationInput, setLocationInput] = useState(location);
  const topRef = useRef<HTMLDivElement>(null);

  // When the URL changes from outside (back button, footer links), show the new
  // values in the text boxes. React's recommended "adjust state on prop change" pattern.
  const [syncedParams, setSyncedParams] = useState({ search, location });
  if (syncedParams.search !== search || syncedParams.location !== location) {
    setSyncedParams({ search, location });
    setSearchInput(search);
    setLocationInput(location);
  }

  const query = useApiQuery(JSON.stringify({ search, category, location, page }), (signal) =>
    api.listEvents({ search, category, location, page, limit: PAGE_SIZE }, signal).then((res) => ({
      events: res.data,
      pagination: res.pagination ?? { page, limit: PAGE_SIZE, total: res.data.length, totalPages: 1 },
    })),
  );
  const state =
    query.status === "success"
      ? ({ status: "ready", ...query.data } as const)
      : query.status === "error"
        ? ({ status: "error", message: query.error } as const)
        : ({ status: "loading" } as const);

  const updateParams = useCallback(
    (changes: Record<string, string | number | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === "" || value === "all" || (key === "page" && value === 1)) params.delete(key);
        else params.set(key, String(value));
      }
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  // Debounce typing: wait 400ms after the last key press before searching.
  useEffect(() => {
    if (searchInput.trim() === search && locationInput.trim() === location) return;
    const timer = setTimeout(() => {
      updateParams({ search: searchInput.trim(), location: locationInput.trim(), page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, locationInput, search, location, updateParams]);

  const hasFilters = Boolean(search || location || category !== "all");

  function goToPage(next: number) {
    updateParams({ page: next });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearFilters() {
    setSearchInput("");
    setLocationInput("");
    router.replace(pathname, { scroll: false });
  }

  return (
    <div ref={topRef} className="scroll-mt-24">
      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border bg-card p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-4 md:grid-cols-[1.4fr_1fr_1fr_auto]">
        <div className="relative">
          <label htmlFor="event-search" className="sr-only">
            Search events
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="event-search"
            type="search"
            placeholder="Search events, e.g. blanket"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="h-11 pl-9"
          />
        </div>
        <div>
          <label htmlFor="event-category" className="sr-only">
            Filter by category
          </label>
          <Select value={category} onValueChange={(value) => updateParams({ category: value, page: 1 })}>
            <SelectTrigger id="event-category" className="w-full data-[size=default]:h-11">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {EVENT_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="relative">
          <label htmlFor="event-location" className="sr-only">
            Filter by location
          </label>
          <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="event-location"
            placeholder="Location, e.g. Dhaka"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="h-11 pl-9"
          />
        </div>
        <Button variant="ghost" className="h-11" onClick={clearFilters} disabled={!hasFilters}>
          <X /> Clear
        </Button>
      </div>

      {/* Result summary */}
      <div className="mt-6 flex min-h-6 items-center justify-between text-sm text-muted-foreground" aria-live="polite">
        {state.status === "ready" ? (
          <p>
            {state.pagination.total === 0
              ? "No events found"
              : `Showing ${(state.pagination.page - 1) * state.pagination.limit + 1}-${Math.min(
                  state.pagination.page * state.pagination.limit,
                  state.pagination.total,
                )} of ${state.pagination.total} upcoming ${state.pagination.total === 1 ? "event" : "events"}`}
          </p>
        ) : state.status === "loading" ? (
          <p>Loading events...</p>
        ) : null}
        <p className="hidden sm:block">Sorted by date - soonest first</p>
      </div>

      {/* Results */}
      <div className="mt-4">
        {state.status === "loading" ? (
          <EventGridSkeleton count={PAGE_SIZE} />
        ) : state.status === "error" ? (
          <ErrorState title="Events could not be loaded" message={state.message} onRetry={query.reload} />
        ) : state.events.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="No events match your filters"
              description="Try a different keyword, another category or a nearby location."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear all filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={CalendarPlus}
              title="No upcoming events yet"
              description="There are no future events right now. Start one and invite your community to help."
              action={
                <Button asChild>
                  <Link href="/create-event">Create an event</Link>
                </Button>
              }
            />
          )
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {state.events.map((event, index) => (
              <EventCard key={event.id} event={event} priority={index < 3} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {state.status === "ready" && state.pagination.totalPages > 1 ? (
        <PaginationBar page={state.pagination.page} totalPages={state.pagination.totalPages} onChange={goToPage} />
      ) : null}
    </div>
  );
}

function pageList(page: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

function PaginationBar({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  return (
    <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <Button variant="outline" size="icon" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        <ChevronLeft />
      </Button>
      {pageList(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-muted-foreground">
            ...
          </span>
        ) : (
          <Button
            key={p}
            variant={p === page ? "default" : "ghost"}
            size="icon"
            onClick={() => onChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={cn(p === page && "pointer-events-none")}
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="icon"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight />
      </Button>
    </nav>
  );
}
