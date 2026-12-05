import { ProfileDraftFeature } from "@/modules/profile/ProfileDraftFeature";
import { ProfilePage } from "@/modules/profile/ui/ProfilePage";

export function ProfileFeature() {
  return <ProfilePage editor={<ProfileDraftFeature />} />;
}
