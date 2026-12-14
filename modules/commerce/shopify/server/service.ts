import "server-only";
import { cache } from "react";
import { customerGraphQL, ShopifyApiError, storefrontGraphQL } from "@/modules/commerce/shopify/server/client";
import {
  CUSTOMER_ADDRESSES_QUERY,
  CUSTOMER_ORDERS_QUERY,
  CUSTOMER_PROFILE_QUERY,
  CUSTOMER_UPDATE_MUTATION,
  CUSTOMER_ADDRESS_UPDATE_MUTATION,
  CUSTOMER_ADDRESS_CREATE_MUTATION,
} from "@/modules/commerce/shopify/graphql/operations";
import { createStorefrontCommerceService } from "@/modules/commerce/shopify/shared/storefront-service";
import { getShopifyDefaultCountryCode, normalizeShopifyCountryCode } from "@/modules/commerce/shopify/shared/config";
import type { CustomerAddress, CustomerOrder, CustomerProfile, CustomerProfileFieldError, CustomerProfileUpdateInput } from "@/modules/commerce/shopify/shared/types";

export type CommerceService = ReturnType<typeof createStorefrontCommerceService> & {
  getCustomerProfile(token: string): Promise<CustomerProfile>;
  updateCustomerProfile(token: string, input: CustomerProfileUpdateInput): Promise<{ profile: CustomerProfile; errors: CustomerProfileFieldError[] }>;
  getCustomerOrders(token: string, first?: number, after?: string): Promise<{ nodes: CustomerOrder[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } }>;
  getCustomerAddresses(token: string, first?: number, after?: string): Promise<{ nodes: CustomerAddress[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } }>;
};

const storefront = createStorefrontCommerceService(storefrontGraphQL);

export const shopifyCommerceService: CommerceService = {
  ...storefront,
  async getCustomerProfile(token) {
    const data = await customerGraphQL<{
      customer: (Omit<CustomerProfile, "phoneNumber" | "emailAddress"> & {
        emailAddress: { emailAddress: string } | null;
        phoneNumber: { phoneNumber: string } | null;
      }) | null;
    }>(token, CUSTOMER_PROFILE_QUERY);
    if (!data.customer) throw new ShopifyApiError("Customer profile is unavailable for this session", 401);
    return {
      ...data.customer,
      emailAddress: data.customer.emailAddress?.emailAddress ?? "",
      phoneNumber: data.customer.phoneNumber?.phoneNumber ?? null,
    };
  },
  async updateCustomerProfile(token, input) {
    const errors: CustomerProfileFieldError[] = [];
    const address = {
      ...input.address,
      firstName: input.firstName,
      lastName: input.lastName,
      zoneCode: input.address.zoneCode || null,
      countryCode: input.address.countryCode.toUpperCase(),
      phoneNumber: input.address.phoneNumber || null,
    };
    try {
      const result = await customerGraphQL<{
        customerUpdate: { userErrors: CustomerProfileFieldError[] };
      }>(token, CUSTOMER_UPDATE_MUTATION, {
        input: { firstName: input.firstName, lastName: input.lastName },
      });
      errors.push(...result.customerUpdate.userErrors);
    } catch {
      errors.push({ field: ["input"], message: "Name details could not be saved." });
    }

    try {
      if (input.addressId) {
        const result = await customerGraphQL<{ customerAddressUpdate: { userErrors: CustomerProfileFieldError[] } }>(
          token,
          CUSTOMER_ADDRESS_UPDATE_MUTATION,
          { addressId: input.addressId, address },
        );
        errors.push(...result.customerAddressUpdate.userErrors);
      } else {
        const result = await customerGraphQL<{ customerAddressCreate: { userErrors: CustomerProfileFieldError[] } }>(
          token,
          CUSTOMER_ADDRESS_CREATE_MUTATION,
          { address, defaultAddress: true },
        );
        errors.push(...result.customerAddressCreate.userErrors);
      }
    } catch {
      errors.push({ field: ["address"], message: "Delivery address could not be saved." });
    }

    const profile = await this.getCustomerProfile(token);
    return { profile, errors };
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

const getCachedShopifyProduct = cache((handle: string, countryCode: string) => shopifyCommerceService.getProduct(handle, countryCode));
const getCachedShopifyProductDetail = cache((handle: string, countryCode: string) => shopifyCommerceService.getProductDetail(handle, countryCode));

export function getShopifyProductByHandle(handle: string, countryCode = getShopifyDefaultCountryCode()) {
  return getCachedShopifyProduct(handle, normalizeShopifyCountryCode(countryCode));
}

export function getShopifyProductDetailByHandle(handle: string, countryCode = getShopifyDefaultCountryCode()) {
  return getCachedShopifyProductDetail(handle, normalizeShopifyCountryCode(countryCode));
}
