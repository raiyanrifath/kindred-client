import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "My Profile" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader eyebrow="Account" title="My profile" description="View your activity and keep your name and photo up to date." />
      <div className="container-page py-10 sm:py-12">
        <ProfileView />
      </div>
    </>
  );
}
