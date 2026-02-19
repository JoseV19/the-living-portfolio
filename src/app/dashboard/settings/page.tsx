import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import SettingsPanel from "@/components/dashboard/SettingsPanel";
import PageHeader from "@/components/ui/PageHeader";
import { updateProfile, syncGitHubRepos } from "../actions";
import {
  getProfileByUserId,
  getDefaultProfile,
} from "@/lib/profile-store";

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const profile = getProfileByUserId(userId) ?? getDefaultProfile(userId);

  return (
    <div className="space-y-8">
      <PageHeader titleKey="settings.pageTitle" descriptionKey="settings.pageDescription" />

      <SettingsPanel
        profile={profile}
        onSave={updateProfile}
        onSync={syncGitHubRepos}
      />
    </div>
  );
}
