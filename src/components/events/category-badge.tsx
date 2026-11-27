import { CATEGORY_STYLES, type EventCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function CategoryBadge({ category, className }: { category: EventCategory; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        CATEGORY_STYLES[category] ?? CATEGORY_STYLES.Other,
        className,
      )}
    >
      {category}
    </span>
  );
}
