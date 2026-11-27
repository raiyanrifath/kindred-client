import { ArrowRight, CalendarPlus, HeartHandshake, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { PublicStats } from "@/lib/types";
import heroImage from "../../../public/images/hero-cleanup.jpg";

export function Hero({ stats }: { stats: PublicStats | null }) {
  return (
    <section className="relative overflow-hidden">
      <div className="paper pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 -right-40 size-[34rem] rounded-full bg-secondary blur-3xl"
        aria-hidden="true"
      />
      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-secondary-foreground shadow-sm">
            <HeartHandshake className="size-4 text-coral" />
            Community volunteering across Bangladesh
          </p>
          <h1 className="mt-6 text-5xl leading-[1.02] font-semibold sm:text-6xl lg:text-7xl">
            Small Acts.{" "}
            <span className="relative whitespace-nowrap text-primary">
              Stronger
              <svg
                viewBox="0 0 300 18"
                className="absolute -bottom-2 left-0 h-3 w-full text-coral"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 13C70 4 150 2 298 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>{" "}
            Communities.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Find a winter clothing drive in Mirpur, a riverside cleanup in Sylhet or a blood donation camp near you.
            Kindred makes it simple to organize local social-service events and bring neighbours together to help.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/upcoming-events">
                Explore Events <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/create-event">
                <CalendarPlus data-icon="inline-start" /> Create Event
              </Link>
            </Button>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-2 gap-6 border-t pt-6">
            <div>
              <dt className="text-sm text-muted-foreground">Upcoming events</dt>
              <dd className="mt-1 font-heading text-3xl font-semibold">{stats ? formatNumber(stats.upcomingEvents) : "-"}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Volunteer sign-ups</dt>
              <dd className="mt-1 font-heading text-3xl font-semibold">{stats ? formatNumber(stats.volunteerSignups) : "-"}</dd>
            </div>
          </dl>
        </div>

        <div className="relative animate-fade-up [animation-delay:120ms]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(20_60_40/0.55)] sm:aspect-[5/5] lg:aspect-[4/5]">
            <Image
              src={heroImage}
              alt="Volunteers in matching shirts collecting plastic waste on a beach"
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            <div className="absolute right-5 bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-card/95 p-4 shadow-lg backdrop-blur">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <MapPin className="size-5" />
              </span>
              <div className="min-w-0">
                {stats && stats.communities > 0 ? (
                  <>
                    <p className="text-sm font-semibold">
                      Events in {formatNumber(stats.communities)} {stats.communities === 1 ? "community" : "communities"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">From Dhaka to Sylhet and Chattogram</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold">Start something in your area</p>
                    <p className="truncate text-xs text-muted-foreground">Be the first to organize an event</p>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="absolute -top-5 -left-4 hidden rotate-[-4deg] rounded-2xl bg-coral px-4 py-3 text-coral-foreground shadow-lg sm:block">
            <p className="font-heading text-lg leading-tight font-semibold">Every hand helps.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
