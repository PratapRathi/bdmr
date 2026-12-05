"use client";

import { ProfileEditor } from "@/modules/profile/ui/ProfileEditor";
import { useProfileDraft } from "@/modules/profile/hooks/use-profile-draft";

export function ProfileDraftFeature() {
  const draft = useProfileDraft();
  return <ProfileEditor {...draft} />;
}
