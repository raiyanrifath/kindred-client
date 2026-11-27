"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { signIn } from "@/lib/auth-client";

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.27 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

/** "Continue with GitHub". Disabled (with an explanation) when GitHub OAuth is not configured in .env. */
export function GithubButton({ enabled, redirectTo }: { enabled: boolean; redirectTo: string }) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    const { error } = await signIn.social({
      provider: "github",
      callbackURL: redirectTo,
      errorCallbackURL: "/login?error=github",
    });
    // On success the browser is redirected to GitHub, so we only get here on failure.
    if (error) {
      toast.error(error.message ?? "GitHub login failed. Please try again.");
      setLoading(false);
    }
  }

  const button = (
    <Button type="button" variant="outline" size="lg" className="w-full" disabled={!enabled || loading} onClick={handleClick}>
      {loading ? <Loader2 className="animate-spin" /> : <GithubIcon className="size-5" />}
      Continue with GitHub
    </Button>
  );

  if (enabled) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="block rounded-lg">
          {button}
        </span>
      </TooltipTrigger>
      <TooltipContent>GitHub login is not configured yet (add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to .env).</TooltipContent>
    </Tooltip>
  );
}
