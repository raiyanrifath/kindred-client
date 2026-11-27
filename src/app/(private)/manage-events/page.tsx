import type { Metadata } from "next";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { ManageEvents } from "@/components/events/manage-events";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Manage Events" };

export default function ManageEventsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your dashboard"
        title="Manage your events"
        description="Only the events you created are listed here. Edit the details or remove an event at any time."
        actions={
          <Button asChild size="lg">
            <Link href="/create-event">
              <CalendarPlus data-icon="inline-start" /> New event
            </Link>
          </Button>
        }
      />
      <div className="container-page py-10 sm:py-12">
        <ManageEvents />
      </div>
    </>
  );
}
