import type { ProfileDraft } from "@/modules/profile/types";
import { ProfileDraftFeature } from "@/modules/profile/ProfileDraftFeature";
import { ProfilePage } from "@/modules/profile/ui/ProfilePage";

export function ProfileFeature({ initialProfile }: { initialProfile: ProfileDraft }) {
  return <ProfilePage editor={<ProfileDraftFeature initialProfile={initialProfile} />} />;
}
