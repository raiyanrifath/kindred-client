import Link from "next/link";
import { cn } from "@/lib/utils";

/** Kindred mark: two leaves forming a heart-like shape, drawn as inline SVG. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M16 24.5c-4.6-2.6-8-6.1-8-10.2A4.3 4.3 0 0 1 16 12a4.3 4.3 0 0 1 8 2.3c0 4.1-3.4 7.6-8 10.2Z"
        className="fill-primary-foreground"
      />
      <path d="M16 12.4v9.4" className="stroke-primary" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="23.5" cy="8.5" r="2.2" className="fill-coral" />
    </svg>
  );
}

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Kindred home">
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span className="font-heading text-[1.35rem] font-semibold tracking-tight text-foreground">Kindred</span>
    </Link>
  );
}
