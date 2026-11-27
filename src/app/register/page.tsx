import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { safeRedirect } from "@/lib/redirect";
import { isGithubConfigured } from "@/lib/server-env";
import { getServerSession } from "@/lib/session";
import authImage from "../../../public/images/auth-community.jpg";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const params = await searchParams;
  const redirectTo = safeRedirect(params.redirect);
  const session = await getServerSession();
  if (session) redirect(redirectTo);

  return (
    <AuthShell
      title="Join Kindred"
      subtitle="Create a free account to join local events and organize your own community projects."
      image={authImage}
      imageAlt="Many hands painted red forming a heart shape"
      quote="No act of kindness, no matter how small, is ever wasted."
    >
      <RegisterForm redirectTo={redirectTo} githubEnabled={isGithubConfigured} />
    </AuthShell>
  );
}
