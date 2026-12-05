import { ProfileFeature } from "@/modules/profile/ProfileFeature";

export const metadata = { title: "Your Profile | BDMR Cricket", description: "Manage your BDMR customer profile and delivery details." };

export default function AccountRoute() {
  return <ProfileFeature />;
}
