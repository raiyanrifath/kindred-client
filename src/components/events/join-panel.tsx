"use client";

import { CalendarCheck2, CheckCircle2, Crown, HandHeart, Loader2, LogIn, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api-query";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatEventDate } from "@/lib/format";

type Status =
  | { kind: "loading" }
  | { kind: "guest" }
  | { kind: "can-join" }
  | { kind: "joined"; joinedAt: string | null }
  | { kind: "organizer" }
  | { kind: "error"; message: string };

/**
 * The "Join" box on the event details page. Guests are asked to log in (and
 * come back here afterwards). Logged-in users join with one click; the API
 * verifies their JWT and blocks duplicate joins.
 */
export function JoinPanel({
  eventId,
  initialCount,
  isPastEvent,
  creatorId,
}: {
  eventId: string;
  initialCount: number;
  isPastEvent: boolean;
  creatorId: string;
}) {
  const { data: session, isPending } = useSession();
  const userId = session?.user.id ?? null;
  const isOrganizer = userId !== null && userId === creatorId;
  // Only ask the API about participation for a logged-in user who is not the organizer.
  const shouldCheck = !isPending && userId !== null && !isOrganizer && !isPastEvent;
  const participation = useApiQuery(shouldCheck ? `participation:${eventId}:${userId}` : null, (signal) =>
    api.participation(eventId, signal).then((res) => res.data),
  );
  // Set after a successful join, so the panel updates without another request.
  const [joinedNow, setJoinedNow] = useState<{ count: number; joinedAt: string | null } | null>(null);
  const [joining, setJoining] = useState(false);

  const count = joinedNow?.count ?? participation.data?.participantCount ?? initialCount;

  let status: Status;
  if (isPending) status = { kind: "loading" };
  else if (!userId) status = { kind: "guest" };
  else if (isOrganizer) status = { kind: "organizer" };
  else if (joinedNow) status = { kind: "joined", joinedAt: joinedNow.joinedAt };
  else if (participation.status === "success")
    status = participation.data.joined ? { kind: "joined", joinedAt: participation.data.joinedAt } : { kind: "can-join" };
  else if (participation.status === "error") status = { kind: "error", message: participation.error };
  else status = { kind: "loading" };

  async function handleJoin() {
    setJoining(true);
    try {
      const res = await api.joinEvent(eventId);
      setJoinedNow({ count: res.data.participantCount, joinedAt: new Date().toISOString() });
      toast.success("You're in! Thank you for volunteering.", {
        description: "You can find this event in Joined Events.",
      });
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 409) {
        setJoinedNow({ count, joinedAt: null });
        toast.info("You have already joined this event.");
      } else {
        toast.error(error instanceof ApiRequestError ? error.message : "Could not join the event. Please try again.");
      }
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-[0_18px_40px_-28px_rgb(20_60_40/0.45)]">
      <div className="flex items-center gap-3">
        <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
          <Users className="size-5" />
        </span>
        <div>
          <p className="font-heading text-3xl leading-none font-semibold" aria-live="polite">
            {count}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{count === 1 ? "volunteer has joined" : "volunteers have joined"}</p>
        </div>
      </div>

      <div className="mt-6 border-t pt-6">
        {isPastEvent ? (
          <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            This event has already taken place. Thank you to everyone who helped!
          </p>
        ) : status.kind === "loading" ? (
          <div className="grid gap-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : status.kind === "guest" ? (
          <div className="grid gap-3">
            <p className="text-sm text-muted-foreground">Log in to join this event. We will bring you right back here.</p>
            <Button size="lg" asChild>
              <Link href={`/login?redirect=${encodeURIComponent(`/events/${eventId}`)}`}>
                <LogIn data-icon="inline-start" /> Log in to join
              </Link>
            </Button>
          </div>
        ) : status.kind === "organizer" ? (
          <div className="grid gap-3">
            <p className="flex items-start gap-2 text-sm">
              <Crown className="mt-0.5 size-4 shrink-0 text-coral" />
              You are organizing this event.
            </p>
            <Button variant="outline" size="lg" asChild>
              <Link href="/manage-events">Manage your events</Link>
            </Button>
          </div>
        ) : status.kind === "joined" ? (
          <div className="grid gap-3">
            <p className="flex items-start gap-2 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <span>
                You have joined this event
                {status.joinedAt ? ` on ${formatEventDate(status.joinedAt)}` : ""}. See you there!
              </span>
            </p>
            <Button variant="outline" size="lg" asChild>
              <Link href="/joined-events">
                <CalendarCheck2 data-icon="inline-start" /> View joined events
              </Link>
            </Button>
          </div>
        ) : status.kind === "error" ? (
          <div className="grid gap-3">
            <p className="text-sm text-destructive">{status.message}</p>
            <Button size="lg" onClick={handleJoin} disabled={joining}>
              {joining ? <Loader2 className="animate-spin" /> : <HandHeart />} Join event
            </Button>
          </div>
        ) : (
          <div className="grid gap-3">
            <p className="text-sm text-muted-foreground">Free to join. You can see all your events in Joined Events.</p>
            <Button size="lg" onClick={handleJoin} disabled={joining}>
              {joining ? <Loader2 className="animate-spin" /> : <HandHeart />}
              {joining ? "Joining..." : "Join this event"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
