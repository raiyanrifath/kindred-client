import { BadgeCheck, CalendarCheck2, LayoutDashboard, MoonStar, ShieldCheck, SlidersHorizontal } from "lucide-react";

const features = [
  {
    icon: SlidersHorizontal,
    title: "Search & local filters",
    text: "Find events by keyword, cause or location, sorted by date so the soonest are always first.",
  },
  {
    icon: CalendarCheck2,
    title: "One-click joining",
    text: "Join with a single click. Duplicate sign-ups are blocked by the database itself.",
  },
  {
    icon: LayoutDashboard,
    title: "Organizer dashboard",
    text: "Edit or remove the events you created, and see how many volunteers have joined.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by design",
    text: "Every action is checked on the server with signed tokens. Only organizers can change their events.",
  },
  {
    icon: BadgeCheck,
    title: "Real organizers",
    text: "Every event shows the member who organized it, so volunteers know who they are meeting.",
  },
  {
    icon: MoonStar,
    title: "Comfortable anywhere",
    text: "Designed for phones, tablets and desktops, with light and dark themes that remember your choice.",
  },
];

export function Features() {
  return (
    <section className="container-page py-20 sm:py-24" aria-labelledby="features-heading">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.6fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Why Kindred</p>
          <h2 id="features-heading" className="section-title mt-3">
            Built for the people who show up
          </h2>
          <p className="section-lead">
            Kindred keeps organizing simple and trustworthy, so volunteers can spend less time coordinating and more time
            helping.
          </p>
        </div>
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="group">
              <span className="flex size-11 items-center justify-center rounded-xl bg-coral/12 text-coral transition-colors group-hover:bg-coral group-hover:text-coral-foreground">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-sans text-lg font-semibold tracking-normal">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
