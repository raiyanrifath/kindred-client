import type { Metadata } from "next";
import { JoinedEvents } from "@/components/events/joined-events";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Joined Events" };

export default function JoinedEventsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your volunteering"
        title="Joined events"
        description="Every event you signed up for, ordered by date. Thank you for showing up for your community."
      />
      <div className="container-page py-10 sm:py-12">
        <JoinedEvents />
      </div>
    </>
  );
}
