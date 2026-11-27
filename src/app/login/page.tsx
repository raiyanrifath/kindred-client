import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { safeRedirect } from "@/lib/redirect";
import { isGithubConfigured } from "@/lib/server-env";
import { getServerSession } from "@/lib/session";
import authImage from "../../../public/images/auth-plantation.jpg";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect);
  const session = await getServerSession();
  if (session) redirect(redirectTo);

  return (
    <AuthShell
      title="Welcome back"
      subtitle={
        params.error === "github"
          ? "GitHub login did not complete. Please try again or use your email and password."
          : "Log in to join events, organize your own and keep track of your impact."
      }
      image={authImage}
      imageAlt="Two hands holding a young green plant"
      quote="The best time to plant a tree was twenty years ago. The second best time is this weekend - with your neighbours."
    >
      <LoginForm redirectTo={redirectTo} githubEnabled={isGithubConfigured} />
    </AuthShell>
  );
}
