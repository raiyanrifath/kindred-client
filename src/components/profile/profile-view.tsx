"use client";

import { CalendarCheck2, CalendarPlus, Loader2, Mail, Save, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/shared/field";
import { ErrorState } from "@/components/shared/states";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api-query";
import { api, ApiRequestError, clearAccessToken } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatMonthYear } from "@/lib/format";
import type { Profile } from "@/lib/types";
import { isValidHttpUrl, profileSchema, toFieldErrors, type FieldErrors } from "@/lib/validation";

export function ProfileView() {
  const query = useApiQuery("profile", (signal) => api.getProfile(signal).then((res) => res.data));

  if (query.status === "error") {
    return <ErrorState title="Your profile could not be loaded" message={query.error} onRetry={query.reload} />;
  }
  if (query.status !== "success") {
    return (
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]" role="status" aria-label="Loading profile">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  return (
    <ProfileContent
      profile={query.data}
      onSaved={(changes) => query.setData((current) => ({ ...current, ...changes }))}
    />
  );
}

function ProfileContent({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (changes: Pick<Profile, "name" | "image">) => void;
}) {
  const { refetch } = useSession();
  const [values, setValues] = useState({ name: profile.name, image: profile.image ?? "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profileSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }
    setSaving(true);
    try {
      const res = await api.updateProfile(parsed.data);
      onSaved({ name: res.data.name, image: res.data.image });
      setValues({ name: res.data.name, image: res.data.image ?? "" });
      // The next API token must carry the new name, and the navbar should update too.
      clearAccessToken();
      await refetch();
      toast.success("Profile updated successfully.");
    } catch (error) {
      if (error instanceof ApiRequestError && Object.keys(error.fields).length) setErrors(error.fields);
      toast.error(error instanceof ApiRequestError ? error.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  const dirty = values.name.trim() !== profile.name || values.image.trim() !== (profile.image ?? "");
  const preview = values.image.trim() && isValidHttpUrl(values.image.trim()) ? values.image.trim() : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <section className="overflow-hidden rounded-2xl border bg-card" aria-label="Profile summary">
        <div className="h-24 bg-gradient-to-r from-primary to-forest-deep" />
        <div className="-mt-12 px-6 pb-6">
          <UserAvatar name={profile.name} image={profile.image} className="size-24 text-2xl ring-4 ring-card" />
          <h2 className="mt-4 text-2xl font-semibold break-words">{profile.name}</h2>
          <p className="mt-1 flex items-center gap-2 text-sm break-all text-muted-foreground">
            <Mail className="size-4 shrink-0" /> {profile.email}
          </p>
          {profile.createdAt ? (
            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <UserRound className="size-4 shrink-0" /> Member since {formatMonthYear(profile.createdAt)}
            </p>
          ) : null}
          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-secondary/70 p-4">
              <dt className="flex items-center gap-1.5 text-xs text-secondary-foreground/80">
                <CalendarPlus className="size-3.5" /> Created
              </dt>
              <dd className="mt-1 font-heading text-3xl font-semibold">{profile.stats.eventsCreated}</dd>
            </div>
            <div className="rounded-xl bg-secondary/70 p-4">
              <dt className="flex items-center gap-1.5 text-xs text-secondary-foreground/80">
                <CalendarCheck2 className="size-3.5" /> Joined
              </dt>
              <dd className="mt-1 font-heading text-3xl font-semibold">{profile.stats.eventsJoined}</dd>
            </div>
          </dl>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/manage-events">My events</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/joined-events">Joined events</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-6 sm:p-8" aria-labelledby="edit-profile-heading">
        <h2 id="edit-profile-heading" className="text-2xl font-semibold">
          Edit profile
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your name appears on the events you organize. Your email address is used to log in and cannot be changed here.
        </p>
        <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-6">
          <Field id="profile-name" label="Full name" error={errors.name} required>
            <Input
              id="profile-name"
              autoComplete="name"
              value={values.name}
              maxLength={60}
              onChange={(e) => {
                setValues((v) => ({ ...v, name: e.target.value }));
                setErrors((er) => ({ ...er, name: "" }));
              }}
              aria-invalid={Boolean(errors.name)}
            />
          </Field>
          <Field id="profile-email" label="Email">
            <Input id="profile-email" value={profile.email} disabled readOnly />
          </Field>
          <Field
            id="profile-image"
            label="Profile picture URL"
            error={errors.image}
            hint="Paste a link to an image (https://...). Leave empty to show your initials."
          >
            <div className="flex items-center gap-4">
              <UserAvatar name={values.name || profile.name} image={preview} className="size-14 shrink-0" />
              <Input
                id="profile-image"
                type="url"
                inputMode="url"
                placeholder="https://example.com/photo.jpg"
                value={values.image}
                onChange={(e) => {
                  setValues((v) => ({ ...v, image: e.target.value }));
                  setErrors((er) => ({ ...er, image: "" }));
                }}
                aria-invalid={Boolean(errors.image)}
              />
            </div>
          </Field>
          <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={!dirty || saving}
              onClick={() => {
                setValues({ name: profile.name, image: profile.image ?? "" });
                setErrors({});
              }}
            >
              Reset
            </Button>
            <Button type="submit" size="lg" disabled={!dirty || saving} className="sm:min-w-40">
              {saving ? <Loader2 className="animate-spin" /> : <Save />}
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
