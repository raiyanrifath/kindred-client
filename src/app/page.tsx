import { connection } from "next/server";
import { Features } from "@/components/home/features";
import { Gallery } from "@/components/home/gallery";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Newsletter } from "@/components/home/newsletter";
import { RecentEvents } from "@/components/home/recent-events";
import { StatsBand } from "@/components/home/stats-band";
import { serverApi } from "@/lib/server-api";

export default async function HomePage() {
  // Render on every request so the numbers and events are always current.
  await connection();
  const [events, stats] = await Promise.all([serverApi.recentEvents(), serverApi.stats()]);

  return (
    <>
      <Hero stats={stats.ok ? stats.data : null} />
      <StatsBand stats={stats.ok ? stats.data : null} error={stats.ok ? undefined : stats.message} />
      <RecentEvents events={events.ok ? events.data : null} error={events.ok ? undefined : events.message} />
      <HowItWorks />
      <Features />
      <Gallery />
      <Newsletter />
    </>
  );
}
