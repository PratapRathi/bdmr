import "server-only";
import { customerGraphQL, storefrontGraphQL } from "@/modules/commerce/shopify/server/client";
import {
  CUSTOMER_ADDRESSES_QUERY,
  CUSTOMER_ORDERS_QUERY,
  CUSTOMER_PROFILE_QUERY,
} from "@/modules/commerce/shopify/graphql/operations";
import { createStorefrontCommerceService } from "@/modules/commerce/shopify/shared/storefront-service";
import type { CustomerAddress, CustomerOrder, CustomerProfile } from "@/modules/commerce/shopify/shared/types";

export type CommerceService = ReturnType<typeof createStorefrontCommerceService> & {
  getCustomerProfile(token: string): Promise<CustomerProfile>;
  getCustomerOrders(token: string, first?: number, after?: string): Promise<{ nodes: CustomerOrder[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } }>;
  getCustomerAddresses(token: string, first?: number, after?: string): Promise<{ nodes: CustomerAddress[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } }>;
};

const storefront = createStorefrontCommerceService(storefrontGraphQL);

export const shopifyCommerceService: CommerceService = {
  ...storefront,
  async getCustomerProfile(token) {
    const data = await customerGraphQL<{
      customer: Omit<CustomerProfile, "phoneNumber"> & { phoneNumber: { phoneNumber: string } | null };
    }>(token, CUSTOMER_PROFILE_QUERY);
    return { ...data.customer, phoneNumber: data.customer.phoneNumber?.phoneNumber ?? null };
  },
  async getCustomerOrders(token, first = 10, after) {
    const data = await customerGraphQL<{ customer: { orders: { nodes: CustomerOrder[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } } } }>(
      token,
      CUSTOMER_ORDERS_QUERY,
      { first, after },
    );
    return data.customer.orders;
  },
  async getCustomerAddresses(token, first = 20, after) {
    const data = await customerGraphQL<{ customer: { addresses: { nodes: CustomerAddress[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } } } }>(
      token,
      CUSTOMER_ADDRESSES_QUERY,
      { first, after },
    );
    return data.customer.addresses;
  },
};
