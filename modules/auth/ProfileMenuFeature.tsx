"use client";

import { ProfileMenu } from "@/modules/auth/ui/ProfileMenu";
import { useProfileMenu } from "@/modules/auth/hooks/use-profile-menu";

export function ProfileMenuFeature() {
  const profileMenu = useProfileMenu();
  return <ProfileMenu {...profileMenu} />;
}
