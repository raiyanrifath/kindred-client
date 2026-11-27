import { CalendarPlus, HandHeart, Search, Sprout } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Discover",
    text: "Browse upcoming events and filter by cause or by area - from Mirpur to Mohammadpur.",
  },
  {
    icon: HandHeart,
    title: "Join",
    text: "Create a free account and join an event in one click. It appears in your Joined Events.",
  },
  {
    icon: CalendarPlus,
    title: "Organize",
    text: "Have an idea? Publish your own event with a date, place and photo in under two minutes.",
  },
  {
    icon: Sprout,
    title: "Make an impact",
    text: "Show up, lend a hand, and watch small acts grow into stronger, kinder communities.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-secondary/45 py-20 sm:py-24" aria-labelledby="how-heading">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How Kindred works</p>
          <h2 id="how-heading" className="section-title mt-3">
            From a good idea to a helping hand
          </h2>
          <p className="section-lead mx-auto">Four simple steps connect people who want to help with the places that need it.</p>
        </div>
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="relative rounded-2xl border bg-card p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
              <span className="absolute top-5 right-6 font-heading text-5xl font-semibold text-secondary dark:text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="relative flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Icon className="size-5" />
              </span>
              <h3 className="relative mt-6 text-xl font-semibold">{title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
