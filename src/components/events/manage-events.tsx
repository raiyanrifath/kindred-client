"use client";

import { CalendarDays, CalendarPlus, Eye, Loader2, MapPin, Pencil, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, ErrorState } from "@/components/shared/states";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api-query";
import { api, ApiRequestError } from "@/lib/api";
import { formatEventDate, formatEventTime, isPast } from "@/lib/format";
import type { KindredEvent } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CategoryBadge } from "./category-badge";
import { EventForm } from "./event-form";
import { EventImage } from "./event-image";

const byDate = (a: KindredEvent, b: KindredEvent) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();

/** Lists only the logged-in user's events, with edit and delete actions. */
export function ManageEvents() {
  const query = useApiQuery("my-events", (signal) => api.myEvents(signal).then((res) => res.data));
  const [editing, setEditing] = useState<KindredEvent | null>(null);
  const [deleting, setDeleting] = useState<KindredEvent | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await api.deleteEvent(deleting.id);
      query.setData((events) => events.filter((e) => e.id !== deleting.id));
      toast.success("Event deleted successfully.", { description: `"${deleting.title}" has been removed.` });
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not delete the event.");
    } finally {
      setDeleteBusy(false);
    }
  }

  if (query.status === "error") {
    return <ErrorState title="Your events could not be loaded" message={query.error} onRetry={query.reload} />;
  }

  if (query.status !== "success") {
    return (
      <div className="grid gap-4" role="status" aria-label="Loading your events">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row">
            <Skeleton className="aspect-[16/10] w-full rounded-xl sm:w-56" />
            <div className="flex-1 space-y-3 py-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-9 w-48" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const events = query.data;

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarPlus}
        title="You have not created any events yet"
        description="Organize a cleanup, a food drive or a blood donation camp - your events will appear here so you can edit or remove them."
        action={
          <Button asChild>
            <Link href="/create-event">
              <CalendarPlus data-icon="inline-start" /> Create your first event
            </Link>
          </Button>
        }
      />
    );
  }

  const upcomingCount = events.filter((e) => !isPast(e.eventDate)).length;
  const totalVolunteers = events.reduce((sum, e) => sum + e.participantCount, 0);

  return (
    <>
      <dl className="mb-8 grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Events created", value: events.length },
          { label: "Upcoming", value: upcomingCount },
          { label: "Volunteers joined", value: totalVolunteers },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border bg-card p-4 sm:p-5">
            <dt className="text-xs text-muted-foreground sm:text-sm">{stat.label}</dt>
            <dd className="mt-1 font-heading text-2xl font-semibold sm:text-3xl">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="grid gap-4">
        {events.map((event) => {
          const past = isPast(event.eventDate);
          return (
            <li key={event.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-shadow hover:shadow-md sm:flex-row">
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-56">
                <EventImage src={event.thumbnailUrl} alt={event.title} sizes="(min-width: 640px) 224px, 100vw" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={event.category} />
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold",
                      past ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
                    )}
                  >
                    {past ? "Completed" : "Upcoming"}
                  </span>
                </div>
                <h3 className="mt-2 truncate text-xl font-semibold">{event.title}</h3>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-primary" />
                    {formatEventDate(event.eventDate)}, {formatEventTime(event.eventDate)}
                  </span>
                  <span className="flex min-w-0 items-center gap-1.5">
                    <MapPin className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{event.location}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="size-4 text-primary" />
                    {event.participantCount} joined
                  </span>
                </p>
                <div className="mt-4 flex flex-wrap gap-2 sm:mt-auto sm:pt-4">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/events/${event.id}`}>
                      <Eye /> View
                    </Link>
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setEditing(event)}>
                    <Pencil /> Edit
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setDeleting(event)}>
                    <Trash2 /> Delete
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Edit dialog */}
      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Edit event</DialogTitle>
            <DialogDescription>Update the details below. Volunteers will see the changes immediately.</DialogDescription>
          </DialogHeader>
          {editing ? (
            <EventForm
              key={editing.id}
              event={editing}
              submitLabel="Save changes"
              submittingLabel="Saving..."
              onCancel={() => setEditing(null)}
              onSubmit={async (input) => {
                const res = await api.updateEvent(editing.id, input);
                query.setData((list) => list.map((e) => (e.id === res.data.id ? res.data : e)).sort(byDate));
                toast.success("Event updated successfully.");
                setEditing(null);
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && !deleteBusy && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{deleting?.title}&quot; will be permanently removed, together with its {deleting?.participantCount ?? 0}{" "}
              volunteer sign-up(s). This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteBusy}>Keep event</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/90"
              disabled={deleteBusy}
              onClick={(e) => {
                e.preventDefault(); // keep the dialog open until the request finishes
                void confirmDelete();
              }}
            >
              {deleteBusy ? <Loader2 className="animate-spin" /> : <Trash2 />}
              {deleteBusy ? "Deleting..." : "Delete event"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
