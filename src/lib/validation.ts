import { z } from "zod";
import { EVENT_CATEGORIES } from "./constants";

/** Shared by the register form (browser) and the Better Auth hook (server). */
export function getPasswordProblem(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  return null;
}

export function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const optionalPhotoUrl = z
  .string()
  .trim()
  .max(2048, "The photo URL is too long.")
  .refine((v) => v === "" || isValidHttpUrl(v), "Enter a valid URL starting with http:// or https://");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60, "Name must be at most 60 characters."),
  email: z.email("Enter a valid email address.").trim(),
  photoUrl: optionalPhotoUrl,
  password: z.string().superRefine((value, ctx) => {
    const problem = getPasswordProblem(value);
    if (problem) ctx.addIssue({ code: "custom", message: problem });
  }),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").trim(),
  password: z.string().min(1, "Enter your password."),
});

export const eventFormSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters.").max(100, "Title must be at most 100 characters."),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters.")
    .max(3000, "Description must be at most 3000 characters."),
  category: z.enum(EVENT_CATEGORIES, { error: "Choose a category." }),
  thumbnailUrl: z
    .string()
    .trim()
    .min(1, "Thumbnail image URL is required.")
    .refine(isValidHttpUrl, "Enter a valid image URL starting with http:// or https://"),
  location: z.string().trim().min(3, "Location must be at least 3 characters.").max(120, "Location is too long."),
  eventDate: z
    .string()
    .min(1, "Choose the event date and time.")
    .refine((v) => !Number.isNaN(new Date(v).getTime()), "Choose a valid date and time.")
    .refine((v) => new Date(v).getTime() > Date.now(), "The event date must be in the future."),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(60, "Name must be at most 60 characters."),
  image: optionalPhotoUrl,
});

export type FieldErrors = Record<string, string>;

/** Converts a zod result into { field: firstMessage }. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
