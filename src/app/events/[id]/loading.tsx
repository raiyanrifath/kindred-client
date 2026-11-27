import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="pb-20" role="status" aria-label="Loading event">
      <div className="container-page pt-8">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-4 aspect-[16/10] w-full rounded-[1.75rem] sm:aspect-[21/9]" />
      </div>
      <div className="container-page mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <Skeleton className="h-12 w-3/4" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
      <span className="sr-only">Loading event...</span>
    </div>
  );
}
