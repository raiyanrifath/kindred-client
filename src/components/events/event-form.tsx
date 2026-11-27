"use client";

import { ImagePlus, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiRequestError } from "@/lib/api";
import { CATEGORY_IMAGES, EVENT_CATEGORIES, type EventCategory } from "@/lib/constants";
import { APP_TIME_ZONE_LABEL, fromDateTimeLocalValue, toDateTimeLocalValue } from "@/lib/format";
import type { EventInput, KindredEvent } from "@/lib/types";
import { eventFormSchema, isValidHttpUrl, toFieldErrors, type FieldErrors } from "@/lib/validation";
import { EventImage } from "./event-image";

interface FormValues {
  title: string;
  description: string;
  category: EventCategory | "";
  thumbnailUrl: string;
  location: string;
  eventDate: string; // datetime-local value in Bangladesh time
}

function initialValues(event?: KindredEvent): FormValues {
  if (!event) return { title: "", description: "", category: "", thumbnailUrl: "", location: "", eventDate: "" };
  return {
    title: event.title,
    description: event.description,
    category: event.category,
    thumbnailUrl: event.thumbnailUrl,
    location: event.location,
    eventDate: toDateTimeLocalValue(new Date(event.eventDate)),
  };
}

/**
 * Create / edit form. Validates in the browser for instant feedback; the API
 * validates again and any field errors it returns are shown under the field.
 */
export function EventForm({
  event,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
}: {
  event?: KindredEvent;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<FormValues>(() => initialValues(event));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [minDate] = useState(() => toDateTimeLocalValue(new Date(Date.now() + 5 * 60_000)));

  function set<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: "" }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = eventFormSchema.safeParse({
      ...values,
      eventDate: values.eventDate ? fromDateTimeLocalValue(values.eventDate) : "",
    });
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(parsed.data);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        if (Object.keys(error.fields).length) setErrors(error.fields);
        toast.error(error.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const suggested = values.category ? CATEGORY_IMAGES[values.category] : null;
  const previewUrl = isValidHttpUrl(values.thumbnailUrl.trim()) ? values.thumbnailUrl.trim() : "";

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6">
      <Field id="title" label="Event title" error={errors.title} required>
        <Input
          id="title"
          placeholder="e.g. Winter Clothes Distribution"
          value={values.title}
          maxLength={100}
          onChange={(e) => set("title", e.target.value)}
          aria-invalid={Boolean(errors.title)}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="category" label="Category" error={errors.category} required>
          <Select value={values.category} onValueChange={(v) => set("category", v as EventCategory)}>
            <SelectTrigger id="category" className="w-full" aria-invalid={Boolean(errors.category)}>
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {EVENT_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="eventDate" label="Date & time" error={errors.eventDate} hint={APP_TIME_ZONE_LABEL} required>
          <Input
            id="eventDate"
            type="datetime-local"
            min={minDate}
            value={values.eventDate}
            onChange={(e) => set("eventDate", e.target.value)}
            aria-invalid={Boolean(errors.eventDate)}
          />
        </Field>
      </div>

      <Field id="location" label="Location" error={errors.location} hint="Area and city, e.g. Mirpur 10, Dhaka" required>
        <Input
          id="location"
          placeholder="e.g. Mirpur 10, Dhaka"
          value={values.location}
          maxLength={120}
          onChange={(e) => set("location", e.target.value)}
          aria-invalid={Boolean(errors.location)}
        />
      </Field>

      <Field
        id="description"
        label="Description"
        error={errors.description}
        hint={`${values.description.trim().length}/3000 - explain what volunteers will do, what to bring and where to meet.`}
        required
      >
        <Textarea
          id="description"
          rows={6}
          maxLength={3000}
          placeholder="Tell volunteers what the event is about, what they will do and what to bring."
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          aria-invalid={Boolean(errors.description)}
          className="min-h-36 bg-card"
        />
      </Field>

      <Field
        id="thumbnailUrl"
        label="Thumbnail image URL"
        error={errors.thumbnailUrl}
        hint="Paste a link to a photo (https://...). It is shown on event cards."
        required
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="thumbnailUrl"
            type="url"
            inputMode="url"
            placeholder="https://images.unsplash.com/..."
            value={values.thumbnailUrl}
            onChange={(e) => set("thumbnailUrl", e.target.value)}
            aria-invalid={Boolean(errors.thumbnailUrl)}
          />
          {suggested ? (
            <Button type="button" variant="secondary" className="shrink-0" onClick={() => set("thumbnailUrl", suggested)}>
              <Sparkles /> Use a suggested photo
            </Button>
          ) : null}
        </div>
      </Field>

      <div className="relative aspect-[16/7] overflow-hidden rounded-xl border bg-muted">
        {previewUrl ? (
          <EventImage src={previewUrl} alt="Thumbnail preview" sizes="(min-width: 768px) 640px, 100vw" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            <ImagePlus className="size-6" />
            The image preview will appear here
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="outline" size="lg" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" size="lg" disabled={submitting} className="sm:min-w-44">
          {submitting ? <Loader2 className="animate-spin" /> : null}
          {submitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
