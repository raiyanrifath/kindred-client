export const EVENT_CATEGORIES = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Food Distribution",
  "Blood Donation",
  "Education Support",
  "Winter Clothing Distribution",
  "Other",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;

/** Suggested thumbnail per category (free Unsplash photos), offered in the event form. */
export const CATEGORY_IMAGES: Record<EventCategory, string> = {
  Cleanup: unsplash("1618477461853-cf6ed80faba5"),
  Plantation: unsplash("1542601906990-b4d3fb778b09"),
  Donation: unsplash("1593113598332-cd288d649433"),
  "Food Distribution": unsplash("1609139003551-ee40f5f73ec0"),
  "Blood Donation": unsplash("1615461066841-6116e61058f4"),
  "Education Support": unsplash("1529390079861-591de354faf5"),
  "Winter Clothing Distribution": unsplash("1489987707025-afc232f7ea0f"),
  Other: unsplash("1559027615-cd4628902d4a"),
};

/** Colour accents for category badges (work in light and dark mode). */
export const CATEGORY_STYLES: Record<EventCategory, string> = {
  Cleanup: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200",
  Plantation: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  Donation: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
  "Food Distribution": "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200",
  "Blood Donation": "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
  "Education Support": "bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-200",
  "Winter Clothing Distribution": "bg-cyan-100 text-cyan-800 dark:bg-cyan-400/15 dark:text-cyan-200",
  Other: "bg-stone-200 text-stone-800 dark:bg-stone-400/15 dark:text-stone-200",
};

export const PRIVATE_ROUTES = ["/create-event", "/manage-events", "/joined-events", "/profile"] as const;

export const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/upcoming-events", label: "Upcoming Events" },
] as const;

export const PRIVATE_NAV = [
  { href: "/create-event", label: "Create Event" },
  { href: "/manage-events", label: "Manage Events" },
  { href: "/joined-events", label: "Joined Events" },
] as const;
