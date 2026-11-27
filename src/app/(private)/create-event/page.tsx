import type { Metadata } from "next";
import { CalendarCheck2, Lightbulb, ShieldCheck } from "lucide-react";
import { CreateEventForm } from "@/components/events/create-event-form";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Create Event" };

const tips = [
  { icon: Lightbulb, title: "Be specific", text: "Say exactly what volunteers will do and what they should bring." },
  { icon: CalendarCheck2, title: "Pick a future date", text: "Events must be scheduled in the future. Times are in Bangladesh time." },
  { icon: ShieldCheck, title: "You stay in control", text: "Only you can edit or delete your event from Manage Events." },
];

export default function CreateEventPage() {
  return (
    <>
      <PageHeader
        eyebrow="Organize"
        title="Create a community event"
        description="Share the details and Kindred members nearby can discover your event and join in."
      />
      <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-2xl border bg-card p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-8" aria-label="Event details form">
          <CreateEventForm />
        </section>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-sans text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase">Tips for a great event</h2>
          {tips.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3 rounded-xl border bg-card/70 p-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </>
  );
}
