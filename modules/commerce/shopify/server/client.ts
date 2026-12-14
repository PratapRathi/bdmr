import "server-only";
import { createGraphQLClient } from "@shopify/graphql-client";
import { createStorefrontApiClient } from "@shopify/storefront-api-client";
import { print, type DocumentNode } from "graphql";
import { executeShopifyRequest, ShopifyApiError } from "@/modules/commerce/shopify/shared/errors";
import { getShopifyStoreDomain, getShopifyStorefrontConfig } from "@/modules/commerce/shopify/shared/config";
import { BRAND_DETAILS_QUERY, MAIN_MENU_QUERY } from "../graphql/operations";
import { BRAND_DETAILS, MAIN_MENU } from "../shared/types";
import { cache } from "react";
import { isIP } from "node:net";
import { getCategorySlugFromUrl } from "@/lib/utils";

export { ShopifyApiError };

let storefrontClient: ReturnType<typeof createStorefrontApiClient> | undefined;
let cartClient: ReturnType<typeof createStorefrontApiClient> | undefined;
let customerApiEndpoint: { url: string; expiresAt: number } | undefined;
let customerApiDiscovery: Promise<string> | undefined;

const CUSTOMER_API_DISCOVERY_TTL = 60 * 60 * 1000;

async function discoverCustomerApiEndpoint(): Promise<string> {
  const storeDomain = getShopifyStoreDomain();

  let response: Response;
  try {
    response = await fetch(`https://${storeDomain}/.well-known/customer-account-api`, { cache: "no-store" });
  } catch {
    throw new ShopifyApiError("Could not discover the Shopify Customer Account API endpoint", 503);
  }

  if (!response.ok) {
    throw new ShopifyApiError("Could not discover the Shopify Customer Account API endpoint", 503);
  }

  let discovery: unknown;
  try {
    discovery = await response.json();
  } catch {
    throw new ShopifyApiError("Shopify returned an invalid Customer Account API discovery response", 503);
  }

  if (
    typeof discovery !== "object" ||
    discovery === null ||
    !("graphql_api" in discovery) ||
    typeof discovery.graphql_api !== "string"
  ) {
    throw new ShopifyApiError("Shopify returned an invalid Customer Account API discovery response", 503);
  }

  try {
    const endpoint = new URL(discovery.graphql_api);
    if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password) {
      throw new Error("Invalid Customer Account API endpoint");
    }
    return endpoint.toString();
  } catch {
    throw new ShopifyApiError("Shopify returned an invalid Customer Account API endpoint", 503);
  }
}

async function getCustomerApiEndpoint(): Promise<string> {
  if (customerApiEndpoint && customerApiEndpoint.expiresAt > Date.now()) return customerApiEndpoint.url;

  if (!customerApiDiscovery) {
    customerApiDiscovery = discoverCustomerApiEndpoint()
      .then((url) => {
        customerApiEndpoint = { url, expiresAt: Date.now() + CUSTOMER_API_DISCOVERY_TTL };
        return url;
      })
      .finally(() => {
        customerApiDiscovery = undefined;
      });
  }

  return customerApiDiscovery;
}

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

// Cart mutations must not be automatically retried: an ambiguous response may have applied already.
export function createCartGraphQL(requestHeaders: Headers) {
  const buyerIp = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "";
  const buyerHeaders = isIP(buyerIp) ? { "Shopify-Storefront-Buyer-IP": buyerIp } : undefined;
  if (!cartClient) {
    const config = getShopifyStorefrontConfig();
    const privateAccessToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_ACCESS_TOKEN;
    cartClient = createStorefrontApiClient({
      storeDomain: config.storeDomain, apiVersion: config.apiVersion, retries: 0,
      ...(privateAccessToken ? { privateAccessToken } : { publicAccessToken: config.accessToken }),
    });
  }
  return <T>(document: DocumentNode, variables: Record<string, unknown> = {}) =>
    executeShopifyRequest(() => cartClient!.request<T>(print(document), { variables, headers: buyerHeaders }));
}

export async function customerGraphQL<T>(
  accessToken: string,
  document: DocumentNode,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const endpoint = await getCustomerApiEndpoint();

  const client = createGraphQLClient({
    url: endpoint,
    headers: {
      Authorization: accessToken,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    retries: 0,
  });

  return executeShopifyRequest(() => client.request<T>(print(document), { variables }));
}

/** <============================= Store-front API =============================> */

export const getMainMenu = cache(async (handle = "main-menu") => {
    const result = await storefrontGraphQL<{menu: MAIN_MENU | null}>(MAIN_MENU_QUERY, { handle });
    return result.menu? getCategorySlugFromUrl(result.menu): null;
});

export const getBrandDetails = cache(async () => {
    const result = await storefrontGraphQL<{shop: BRAND_DETAILS}>(BRAND_DETAILS_QUERY);
  return result.shop;
})
