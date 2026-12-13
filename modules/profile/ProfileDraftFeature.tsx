"use client";

import { ProfileEditor } from "@/modules/profile/ui/ProfileEditor";
import { useProfileDraft } from "@/modules/profile/hooks/use-profile-draft";

export function ProfileDraftFeature({ initialProfile }: { initialProfile: import("@/modules/profile/types").ProfileDraft }) {
  const draft = useProfileDraft(initialProfile);
  return <ProfileEditor {...draft} />;
}
