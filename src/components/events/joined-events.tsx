"use client";

import { ArrowRight, CalendarHeart, HandHeart } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/use-api-query";
import { api } from "@/lib/api";
import { formatEventDate, isPast } from "@/lib/format";
import type { JoinedEvent } from "@/lib/types";
import { EventCard } from "./event-card";
import { EventGridSkeleton } from "./event-card-skeleton";

/** Only the events the logged-in user joined, sorted by event date (from GET /api/joined-events). */
export function JoinedEvents() {
  const query = useApiQuery("joined-events", (signal) => api.joinedEvents(signal).then((res) => res.data));

  if (query.status === "error") {
    return <ErrorState title="Your joined events could not be loaded" message={query.error} onRetry={query.reload} />;
  }
  if (query.status !== "success") return <EventGridSkeleton count={3} />;
  const events = query.data;
  if (events.length === 0) {
    return (
      <EmptyState
        icon={HandHeart}
        title="You have not joined any events yet"
        description="Find an event that matters to you and join it - it will show up here so you never miss the date."
        action={
          <Button asChild>
            <Link href="/upcoming-events">
              Explore upcoming events <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        }
      />
    );
  }

  const upcoming = events.filter((e) => !isPast(e.eventDate));
  const completed = events.filter((e) => isPast(e.eventDate));

  return (
    <div className="space-y-14">
      <section aria-labelledby="joined-upcoming">
        <div className="flex items-center gap-3">
          <CalendarHeart className="size-5 text-primary" />
          <h2 id="joined-upcoming" className="text-2xl font-semibold">
            Coming up <span className="text-muted-foreground">({upcoming.length})</span>
          </h2>
        </div>
        {upcoming.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            None of your joined events are coming up.{" "}
            <Link href="/upcoming-events" className="font-medium text-primary hover:underline">
              Find a new one
            </Link>
            .
          </p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <JoinedCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {completed.length > 0 ? (
        <section aria-labelledby="joined-completed">
          <h2 id="joined-completed" className="text-2xl font-semibold">
            Completed <span className="text-muted-foreground">({completed.length})</span>
          </h2>
          <div className="mt-6 grid gap-6 opacity-90 sm:grid-cols-2 lg:grid-cols-3">
            {completed.map((event) => (
              <JoinedCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function JoinedCard({ event }: { event: JoinedEvent }) {
  return (
    <EventCard
      event={event}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">Joined {formatEventDate(event.joinedAt)}</span>
          <Button size="sm" variant="secondary" asChild>
            <Link href={`/events/${event.id}`}>
              View details <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      }
    />
  );
}
