import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeRedirect } from "@/lib/redirect";
import { getServerSession } from "@/lib/session";

/**
 * Every page inside (private) requires a logged-in user. The session cookie is
 * validated on the server on every request, so private pages keep working
 * after a browser refresh, and logged-out visitors are sent to the login page.
 * (proxy.ts already redirects visitors without any session cookie; this is
 * the secure check that also catches expired or forged cookies.)
 */
export default async function PrivateLayout({ children }: LayoutProps<"/">) {
  const session = await getServerSession();
  if (!session) {
    const requested = safeRedirect((await headers()).get("x-kindred-path"), "");
    redirect(requested ? `/login?redirect=${encodeURIComponent(requested)}` : "/login");
  }
  return <>{children}</>;
}
