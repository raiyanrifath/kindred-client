import { CalendarHeart, HandHeart, MapPinned, UsersRound } from "lucide-react";
import { formatNumber } from "@/lib/format";
import type { PublicStats } from "@/lib/types";

/** Live platform numbers, read from MongoDB through GET /api/stats. */
export function StatsBand({ stats, error }: { stats: PublicStats | null; error?: string }) {
  const items = [
    { icon: CalendarHeart, label: "Upcoming events", value: stats?.upcomingEvents },
    { icon: HandHeart, label: "Volunteer sign-ups", value: stats?.volunteerSignups },
    { icon: UsersRound, label: "Community members", value: stats?.members },
    { icon: MapPinned, label: "Communities reached", value: stats?.communities },
  ];

  return (
    <section aria-labelledby="stats-heading" className="border-y bg-forest-deep text-white dark:bg-card">
      <h2 id="stats-heading" className="sr-only">
        Kindred in numbers
      </h2>
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-12 lg:grid-cols-4">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[oklch(0.85_0.09_150)] dark:bg-secondary dark:text-primary">
              <Icon className="size-6" />
            </span>
            <div>
              <p className="font-heading text-3xl font-semibold sm:text-4xl dark:text-foreground">
                {value === undefined ? "-" : formatNumber(value)}
              </p>
              <p className="text-sm text-white/70 dark:text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>
      {error ? (
        <p className="container-page pb-6 text-xs text-white/60 dark:text-muted-foreground">
          Live statistics are unavailable right now: {error}
        </p>
      ) : null}
    </section>
  );
}
