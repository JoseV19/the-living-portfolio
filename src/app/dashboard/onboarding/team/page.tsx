import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  getOrgByOwnerId,
  getOrgMembers,
  getOnboardingRepos,
} from "@/lib/onboarding-store";
import TeamPanel from "@/components/onboarding/TeamPanel";

export default async function TeamPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const org = getOrgByOwnerId(userId);
  if (!org) redirect("/dashboard/onboarding");

  const members = getOrgMembers(org.id);
  const repos = getOnboardingRepos(org.id);
  const orgRepos = repos.map((r) => ({ id: r.id, name: r.full_name }));

  return <TeamPanel org={org} members={members} orgRepos={orgRepos} />;
}
