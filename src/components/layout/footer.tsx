import Link from "next/link";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { LogoMark } from "./logo";

const explore = [
  { href: "/upcoming-events", label: "Upcoming events" },
  { href: "/create-event", label: "Organize an event" },
  { href: "/joined-events", label: "My joined events" },
  { href: "/manage-events", label: "Manage my events" },
];

const account = [
  { href: "/register", label: "Create an account" },
  { href: "/login", label: "Log in" },
  { href: "/profile", label: "My profile" },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t bg-forest-deep text-[oklch(0.93_0.015_120)] dark:bg-[oklch(0.15_0.012_165)]">
      <div className="container-page grid gap-12 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Kindred home">
            <LogoMark className="[&_rect]:fill-[oklch(0.96_0.015_90)] [&_path:first-of-type]:fill-forest-deep [&_path:last-of-type]:stroke-[oklch(0.96_0.015_90)]" />
            <span className="font-heading text-2xl font-semibold text-white">Kindred</span>
          </Link>
          <p className="mt-4 font-heading text-lg text-white/90 italic">Small Acts. Stronger Communities.</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
            Kindred helps neighbours discover, organize and join local volunteering and social-service events -
            from winter clothing drives in Dhaka to riverside cleanups in Sylhet.
          </p>
        </div>

        <nav className="md:col-span-2" aria-label="Explore">
          <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {explore.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="md:col-span-3" aria-label="Categories">
          <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">Causes</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm md:grid-cols-1">
            {EVENT_CATEGORIES.slice(0, 6).map((category) => (
              <li key={category}>
                <Link
                  href={`/upcoming-events?category=${encodeURIComponent(category)}`}
                  className="text-white/80 transition-colors hover:text-white"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="md:col-span-3" aria-label="Account">
          <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">Account</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {account.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Kindred. Built for communities across Bangladesh.</p>
          <p>Event times are shown in Bangladesh time (GMT+6).</p>
        </div>
      </div>
    </footer>
  );
}
