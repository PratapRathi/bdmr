import { ProfileFeature } from "@/modules/profile/ProfileFeature";
import { getAuthenticatedCustomerToken } from "@/modules/auth/server/customer-token";
import { ShopifyApiError } from "@/modules/commerce/shopify/server/client";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import { profileDraftFromCustomer } from "@/modules/profile/types";
import { redirect } from "next/navigation";

export const metadata = { title: "Your Profile | BDMR Cricket", description: "Manage your BDMR customer profile and delivery details." };

export default async function AccountRoute() {
  const token = await getAuthenticatedCustomerToken();
  if (!token) redirect("/");

  let customer;
  try {
    customer = await shopifyCommerceService.getCustomerProfile(token);
  } catch (error) {
    if (error instanceof ShopifyApiError && error.status === 401) redirect("/");
    throw error;
  }

  return <ProfileFeature initialProfile={profileDraftFromCustomer(customer)} />;
}
