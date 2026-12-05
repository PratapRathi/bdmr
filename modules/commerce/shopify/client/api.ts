import type {
  Connection,
  CustomerAddress,
  CustomerOrder,
  CustomerProfile,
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

const storefrontService = createStorefrontCommerceService(storefrontGraphQL);

export const commerceApi = {
  ...storefrontService,
  customerProfile: () => requestCustomer<CustomerProfile>("profile"),
  customerOrders: (after?: string) =>
    requestCustomer<Connection<CustomerOrder>>(`orders${after ? `?after=${encodeURIComponent(after)}` : ""}`),
  customerAddresses: (after?: string) =>
    requestCustomer<Connection<CustomerAddress>>(`addresses${after ? `?after=${encodeURIComponent(after)}` : ""}`),
};
