import { EventGridSkeleton } from "@/components/events/event-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/** Shown while a private page loads. It lives inside (private) so the session check in
 *  (private)/layout.tsx runs first and can answer with a real HTTP redirect. */
export default function Loading() {
  return (
    <div className="container-page py-12" role="status" aria-label="Loading">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="mt-4 h-12 w-2/3 max-w-xl" />
      <Skeleton className="mt-4 h-5 w-1/2 max-w-md" />
      <div className="mt-10">
        <EventGridSkeleton count={3} />
      </div>
    </div>
  );
}
