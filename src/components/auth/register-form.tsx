"use client";

import { Check, Loader2, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/shared/field";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clearAccessToken } from "@/lib/api";
import { signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { isValidHttpUrl, registerSchema, toFieldErrors, type FieldErrors } from "@/lib/validation";
import { GithubButton } from "./github-button";
import { PasswordInput } from "./password-input";

const passwordRules = [
  { label: "At least 6 characters", test: (p: string) => p.length >= 6 },
  { label: "One uppercase letter (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a-z)", test: (p: string) => /[a-z]/.test(p) },
];

export function RegisterForm({ redirectTo, githubEnabled }: { redirectTo: string; githubEnabled: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", photoUrl: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const update = (field: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((err) => ({ ...err, [field]: "" }));
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setLoading(true);
    const { name, email, password, photoUrl } = parsed.data;
    const { error } = await signUp.email({ name, email, password, image: photoUrl || undefined });
    if (error) {
      setLoading(false);
      const message =
        error.code === "USER_ALREADY_EXISTS" || error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
          ? "An account with this email already exists. Try logging in instead."
          : (error.message ?? "Registration failed. Please try again.");
      if (/email/i.test(message)) setErrors((err) => ({ ...err, email: message }));
      if (/password/i.test(message)) setErrors((err) => ({ ...err, password: message }));
      toast.error(message);
      return;
    }

    clearAccessToken();
    toast.success(`Welcome to Kindred, ${name.split(" ")[0]}!`, { description: "Your account is ready." });
    router.replace(redirectTo);
    router.refresh();
  }

  const showPreview = values.photoUrl.trim() !== "" && isValidHttpUrl(values.photoUrl.trim());

  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <Field id="name" label="Full name" error={errors.name} required>
          <Input
            id="name"
            autoComplete="name"
            placeholder="e.g. Nusrat Jahan"
            value={values.name}
            onChange={update("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
        </Field>
        <Field id="email" label="Email" error={errors.email} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={update("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
        </Field>
        <Field
          id="photoUrl"
          label="Photo URL"
          error={errors.photoUrl}
          hint="Optional. A link to your profile picture - leave it empty to use your initials."
        >
          <div className="flex items-center gap-3">
            <UserAvatar name={values.name || "Kindred"} image={showPreview ? values.photoUrl.trim() : null} className="size-10 shrink-0" />
            <Input
              id="photoUrl"
              type="url"
              inputMode="url"
              placeholder="https://example.com/my-photo.jpg"
              value={values.photoUrl}
              onChange={update("photoUrl")}
              aria-invalid={Boolean(errors.photoUrl)}
              aria-describedby={errors.photoUrl ? "photoUrl-error" : "photoUrl-hint"}
            />
          </div>
        </Field>
        <Field id="password" label="Password" error={errors.password} required>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={values.password}
            onChange={update("password")}
            aria-invalid={Boolean(errors.password)}
            aria-describedby="password-rules"
          />
          <ul id="password-rules" className="grid gap-1 pt-1 text-xs sm:grid-cols-3" aria-label="Password requirements">
            {passwordRules.map((rule) => {
              const ok = rule.test(values.password);
              return (
                <li key={rule.label} className={cn("flex items-center gap-1.5", ok ? "text-primary" : "text-muted-foreground")}>
                  {ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <UserPlus />}
          {loading ? "Creating your account..." : "Create account"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs tracking-wider text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>

      <GithubButton enabled={githubEnabled} redirectTo={redirectTo} />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={redirectTo === "/" ? "/login" : `/login?redirect=${encodeURIComponent(redirectTo)}`}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
