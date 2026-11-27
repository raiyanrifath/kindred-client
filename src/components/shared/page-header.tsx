import { cn } from "@/lib/utils";

/** Consistent heading block used at the top of every inner page. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden border-b bg-secondary/40", className)}>
      <div className="paper pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="container-page relative flex flex-col gap-6 py-10 sm:py-14 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl animate-fade-up">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{title}</h1>
          {description ? <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-3">{actions}</div> : null}
      </div>
    </div>
  );
}
