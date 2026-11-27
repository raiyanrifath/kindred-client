"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { EventForm } from "./event-form";

export function CreateEventForm() {
  const router = useRouter();
  return (
    <EventForm
      submitLabel="Publish event"
      submittingLabel="Publishing..."
      onSubmit={async (input) => {
        const res = await api.createEvent(input);
        toast.success("Event created successfully!", { description: `"${res.data.title}" is now live for volunteers.` });
        router.push("/upcoming-events");
        router.refresh();
      }}
    />
  );
}
