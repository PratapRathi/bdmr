import { ShopifyApiError } from "@/modules/commerce/shopify/shared/errors";

export const DEFAULT_SHOPIFY_API_VERSION = "2026-10";

export function getShopifyStorefrontConfig() {
  const rawDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const domain = rawDomain?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const accessToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

  if (!domain) throw new ShopifyApiError("Missing Shopify configuration: NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", 503);
  if (!accessToken) {
    throw new ShopifyApiError("Missing Shopify configuration: NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN", 503);
  }

  return {
    storeDomain: domain,
    accessToken,
    apiVersion: process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || DEFAULT_SHOPIFY_API_VERSION,
  };
}

export function requireShopifyEnvironment(name: string, value?: string) {
  if (!value) throw new ShopifyApiError(`Missing Shopify configuration: ${name}`, 503);
  return value;
}
