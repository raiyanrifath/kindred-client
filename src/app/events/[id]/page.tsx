import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, Clock, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryBadge } from "@/components/events/category-badge";
import { EventImage } from "@/components/events/event-image";
import { JoinPanel } from "@/components/events/join-panel";
import { ErrorState } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { APP_TIME_ZONE_LABEL, formatEventTime, formatLongDate, isPast, relativeDays } from "@/lib/format";
import { serverApi } from "@/lib/server-api";

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const { id } = await params;
  const result = await serverApi.event(id);
  if (!result.ok) return { title: "Event" };
  return { title: result.data.title, description: result.data.description.slice(0, 155) };
}

/** Public event details page - anyone can view it, only logged-in users can join. */
export default async function EventDetailsPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const result = await serverApi.event(id);

  if (!result.ok) {
    if (result.status === 404 || result.status === 400) notFound();
    return (
      <div className="container-page py-16">
        <ErrorState title="This event could not be loaded" message={result.message} />
      </div>
    );
  }

  const event = result.data;
  const past = isPast(event.eventDate);

  return (
    <article className="pb-20">
      <div className="container-page pt-6 sm:pt-8">
        <Button variant="ghost" asChild className="-ml-3">
          <Link href="/upcoming-events">
            <ArrowLeft data-icon="inline-start" /> All upcoming events
          </Link>
        </Button>
      </div>

      <div className="container-page mt-4">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-muted sm:aspect-[21/9]">
          <EventImage src={event.thumbnailUrl} alt={event.title} priority sizes="(min-width: 1280px) 1216px, 100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
          <div className="absolute bottom-0 left-0 flex flex-wrap items-center gap-2 p-5 sm:p-8">
            <CategoryBadge category={event.category} />
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-charcoal">
              {relativeDays(event.eventDate)}
            </span>
          </div>
        </div>
      </div>

      <div className="container-page mt-10 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <div className="min-w-0">
          <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">{event.title}</h1>

          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-card p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                <CalendarDays className="size-4 text-primary" /> Date
              </dt>
              <dd className="mt-2 font-medium">{formatLongDate(event.eventDate)}</dd>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                <Clock className="size-4 text-primary" /> Time
              </dt>
              <dd className="mt-2 font-medium">
                {formatEventTime(event.eventDate)}
                <span className="block text-xs font-normal text-muted-foreground">{APP_TIME_ZONE_LABEL}</span>
              </dd>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                <MapPin className="size-4 text-primary" /> Location
              </dt>
              <dd className="mt-2 font-medium break-words">{event.location}</dd>
            </div>
          </dl>

          <section className="mt-10" aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-2xl font-semibold">
              About this event
            </h2>
            <div className="mt-4 max-w-none space-y-4 text-base leading-relaxed whitespace-pre-line text-foreground/85">
              {event.description}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <JoinPanel eventId={event.id} initialCount={event.participantCount} isPastEvent={past} creatorId={event.creator.id} />

          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-sans text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Organized by</h2>
            <div className="mt-4 flex items-center gap-3">
              <UserAvatar name={event.creator.name} className="size-12" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{event.creator.name}</p>
                <p className="text-sm text-muted-foreground">Kindred organizer</p>
              </div>
            </div>
            {event.creator.email ? (
              <Button variant="outline" className="mt-5 w-full" asChild>
                <a href={`mailto:${event.creator.email}?subject=${encodeURIComponent(`About: ${event.title}`)}`}>
                  <Mail data-icon="inline-start" /> Contact organizer
                </a>
              </Button>
            ) : null}
          </div>
        </aside>
      </div>
    </article>
  );
}
