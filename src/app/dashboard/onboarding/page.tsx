import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  getOrgByUserId,
  getMemberAccessibleRepos,
} from "@/lib/onboarding-store";
import CreateOrgPrompt from "@/components/onboarding/CreateOrgPrompt";
import OrgReposList from "@/components/onboarding/OrgReposList";

export default async function OnboardingPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const org = getOrgByUserId(userId);

  if (!org) {
    return <CreateOrgPrompt />;
  }

  const isAdmin = org.owner_user_id === userId;
  const repos = getMemberAccessibleRepos(org.id, userId);

  return (
    <OrgReposList repos={repos} isAdmin={isAdmin} orgName={org.name} />
  );
}
