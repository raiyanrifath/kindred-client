import type { Metadata } from "next";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { EventGridSkeleton } from "@/components/events/event-card-skeleton";
import { EventsExplorer } from "@/components/events/events-explorer";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Upcoming Events",
  description: "Browse upcoming volunteering and social-service events across Bangladesh.",
};

export default function UpcomingEventsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Discover"
        title="Upcoming events"
        description="Every future event on Kindred, soonest first. Search by keyword or narrow down by cause and location."
        actions={
          <Button asChild size="lg">
            <Link href="/create-event">
              <CalendarPlus data-icon="inline-start" /> Create Event
            </Link>
          </Button>
        }
      />
      <div className="container-page py-10 sm:py-12">
        {/* useSearchParams() inside EventsExplorer needs a Suspense boundary */}
        <Suspense fallback={<EventGridSkeleton count={9} />}>
          <EventsExplorer />
        </Suspense>
      </div>
    </>
  );
}
