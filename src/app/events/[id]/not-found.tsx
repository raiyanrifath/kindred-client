import { CalendarX2 } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";

export default function EventNotFound() {
  return (
    <div className="container-page py-20">
      <EmptyState
        icon={CalendarX2}
        title="Event not found"
        description="This event may have been removed by its organizer, or the link is incorrect."
        action={
          <Button asChild>
            <Link href="/upcoming-events">Browse upcoming events</Link>
          </Button>
        }
      />
    </div>
  );
}
