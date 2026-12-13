import type {
  Connection,
  CustomerAddress,
  CustomerOrder,
  CustomerProfile,
  CustomerProfileFieldError,
  CustomerProfileUpdateInput,
} from "@/modules/commerce/shopify/shared/types";
import { createStorefrontCommerceService } from "@/modules/commerce/shopify/shared/storefront-service";
import { storefrontGraphQL } from "@/modules/commerce/shopify/client/storefront-client";

async function requestCustomer<T>(path: string): Promise<T> {
  const response = await fetch(`/api/commerce/customer/${path}`, {
    headers: { Accept: "application/json" },
    credentials: "same-origin",
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? "Customer request could not be completed");
  }
  return response.json() as Promise<T>;
}

async function updateCustomerProfile(input: CustomerProfileUpdateInput): Promise<{
  profile: CustomerProfile;
  errors: CustomerProfileFieldError[];
}> {
  const response = await fetch("/api/commerce/customer/profile", {
    method: "PATCH",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? "Profile changes could not be saved");
  }
  return response.json() as Promise<{ profile: CustomerProfile; errors: CustomerProfileFieldError[] }>;
}

const storefrontService = createStorefrontCommerceService(storefrontGraphQL);

export const commerceApi = {
  ...storefrontService,
  customerProfile: () => requestCustomer<CustomerProfile>("profile"),
  updateCustomerProfile,
  customerOrders: (after?: string) =>
    requestCustomer<Connection<CustomerOrder>>(`orders${after ? `?after=${encodeURIComponent(after)}` : ""}`),
  customerAddresses: (after?: string) =>
    requestCustomer<Connection<CustomerAddress>>(`addresses${after ? `?after=${encodeURIComponent(after)}` : ""}`),
};
