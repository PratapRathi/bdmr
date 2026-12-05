"use client";

import { createStorefrontApiClient } from "@shopify/storefront-api-client";
import { print, type DocumentNode } from "graphql";
import { executeShopifyRequest } from "@/modules/commerce/shopify/shared/errors";
import { getShopifyStorefrontConfig } from "@/modules/commerce/shopify/shared/config";

let client: ReturnType<typeof createStorefrontApiClient> | undefined;

function getClient() {
  if (!client) {
    const config = getShopifyStorefrontConfig();
    client = createStorefrontApiClient({
      storeDomain: config.storeDomain,
      apiVersion: config.apiVersion,
      publicAccessToken: config.accessToken,
      clientName: "BDMR Storefront",
      retries: 1,
    });
  }

  return client;
}

export function storefrontGraphQL<T>(document: DocumentNode, variables: Record<string, unknown> = {}) {
  return executeShopifyRequest(() => getClient().request<T>(print(document), { variables }));
}
