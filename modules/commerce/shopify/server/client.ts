import "server-only";
import { createGraphQLClient } from "@shopify/graphql-client";
import { createStorefrontApiClient } from "@shopify/storefront-api-client";
import { print, type DocumentNode } from "graphql";
import { executeShopifyRequest, ShopifyApiError } from "@/modules/commerce/shopify/shared/errors";
import { getShopifyStorefrontConfig, requireShopifyEnvironment } from "@/modules/commerce/shopify/shared/config";
import { BRAND_DETAILS_QUERY, MAIN_MENU_QUERY } from "../graphql/operations";
import { BRAND_DETAILS, MAIN_MENU } from "../shared/types";
import { cache } from "react";

export { ShopifyApiError };

let storefrontClient: ReturnType<typeof createStorefrontApiClient> | undefined;

function getStorefrontClient() {
  if (!storefrontClient) {
    const config = getShopifyStorefrontConfig();
    storefrontClient = createStorefrontApiClient({
      storeDomain: config.storeDomain,
      apiVersion: config.apiVersion,
      publicAccessToken: config.accessToken,
      clientName: "BDMR Storefront",
      retries: 1,
    });
  }

  return storefrontClient;
}

export function storefrontGraphQL<T>(document: DocumentNode, variables: Record<string, unknown> = {}) {
  return executeShopifyRequest(() => getStorefrontClient().request<T>(print(document), { variables }));
}

export async function customerGraphQL<T>(
  accessToken: string,
  document: DocumentNode,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const endpoint = requireShopifyEnvironment(
    "SHOPIFY_CUSTOMER_ACCOUNT_API_URL",
    process.env.SHOPIFY_CUSTOMER_ACCOUNT_API_URL,
  );

  try {
    const endpointUrl = new URL(endpoint);
    if (endpointUrl.protocol !== "https:") {
      throw new ShopifyApiError("SHOPIFY_CUSTOMER_ACCOUNT_API_URL must use HTTPS", 503);
    }
  } catch (error) {
    if (error instanceof ShopifyApiError) throw error;
    throw new ShopifyApiError("SHOPIFY_CUSTOMER_ACCOUNT_API_URL must be a valid HTTPS URL", 503);
  }

  const client = createGraphQLClient({
    url: endpoint,
    headers: { Authorization: `Bearer ${accessToken}` },
    retries: 0,
  });

  return executeShopifyRequest(() => client.request<T>(print(document), { variables }));
}

/** <============================= Store-front API =============================> */

export const getMainMenu = cache(async (handle = "main-menu") => {
    const result = await storefrontGraphQL<{menu: MAIN_MENU | null}>(MAIN_MENU_QUERY, { handle });
  return result.menu;
});

export const getBrandDetails = cache(async () => {
    const result = await storefrontGraphQL<{shop: BRAND_DETAILS}>(BRAND_DETAILS_QUERY);
  return result.shop;
})