"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/states";

/** Shown if a page crashes while rendering. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex flex-1 items-center py-20">
      <ErrorState
        className="w-full"
        title="Something went wrong"
        message="An unexpected error occurred while loading this page. Please try again."
        onRetry={reset}
      />
    </div>
  );
}
