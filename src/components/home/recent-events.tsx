import { ArrowRight, CalendarPlus, CalendarSearch } from "lucide-react";
import Link from "next/link";
import { EventCard } from "@/components/events/event-card";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import type { KindredEvent } from "@/lib/types";

/** The next six upcoming events (GET /api/events/recent, which uses .limit(6) in MongoDB). */
export function RecentEvents({ events, error }: { events: KindredEvent[] | null; error?: string }) {
  return (
    <section className="container-page py-20 sm:py-24" aria-labelledby="recent-heading">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Happening soon</p>
          <h2 id="recent-heading" className="section-title mt-3">
            Upcoming events near you
          </h2>
          <p className="section-lead">Real events created by Kindred members. Pick one, join in, and show up.</p>
        </div>
        <Button variant="outline" asChild className="self-start md:self-auto">
          <Link href="/upcoming-events">
            View all events <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </div>

      <div className="mt-10">
        {error ? (
          <ErrorState title="Events could not be loaded" message={error} />
        ) : !events || events.length === 0 ? (
          <EmptyState
            icon={CalendarSearch}
            title="No upcoming events yet"
            description="Be the first to bring your community together - create an event and invite your neighbours to help."
            action={
              <Button asChild>
                <Link href="/create-event">
                  <CalendarPlus data-icon="inline-start" /> Create the first event
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event, index) => (
              <EventCard key={event.id} event={event} priority={index < 3} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
