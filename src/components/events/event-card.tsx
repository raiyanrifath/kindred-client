import { ArrowUpRight, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { dateParts, formatEventDate, formatEventTime, relativeDays } from "@/lib/format";
import type { KindredEvent } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CategoryBadge } from "./category-badge";
import { EventImage } from "./event-image";

/** Card used in every event grid. Fixed image ratio + flex layout keep all cards the same height. */
export function EventCard({
  event,
  footer,
  priority,
  className,
}: {
  event: KindredEvent;
  footer?: React.ReactNode;
  priority?: boolean;
  className?: string;
}) {
  const { month, day } = dateParts(event.eventDate);
  const when = relativeDays(event.eventDate);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgb(20_60_40/0.45)]",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <EventImage
          src={event.thumbnailUrl}
          alt={event.title}
          priority={priority}
          className="transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <CategoryBadge category={event.category} className="shadow-sm" />
          <div className="flex min-w-12 flex-col items-center rounded-xl bg-card/95 px-2.5 py-1.5 text-center shadow-sm backdrop-blur">
            <span className="text-[0.65rem] font-bold tracking-wider text-coral uppercase">{month}</span>
            <span className="font-heading text-xl leading-none font-semibold">{day}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className={cn("text-xs font-semibold", when === "Ended" ? "text-muted-foreground" : "text-primary")}>{when}</p>
        <h3 className="mt-1.5 line-clamp-2 min-h-[3.5rem] text-xl leading-7 font-semibold">
          <Link href={`/events/${event.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {event.title}
          </Link>
        </h3>

        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">{event.location}</span>
          </li>
          <li className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-primary" />
            <span>{formatEventDate(event.eventDate)}</span>
            <Clock className="ml-1 size-4 shrink-0 text-primary" />
            <span>{formatEventTime(event.eventDate)}</span>
          </li>
        </ul>

        <div className="mt-auto" aria-hidden="true">
          <div className="h-5" />
        </div>
        <div className="flex items-center justify-between gap-3 border-t pt-4">
          <p className="min-w-0 truncate text-sm">
            <span className="text-muted-foreground">by </span>
            <span className="font-medium">{event.creator.name}</span>
          </p>
          <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="size-4" />
            {event.participantCount}
            <ArrowUpRight className="ml-1 size-4 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
          </span>
        </div>
        {footer ? <div className="relative z-10 mt-4">{footer}</div> : null}
      </div>
    </article>
  );
}
