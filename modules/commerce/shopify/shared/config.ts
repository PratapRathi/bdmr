import { ShopifyApiError } from "@/modules/commerce/shopify/shared/errors";

export const DEFAULT_SHOPIFY_API_VERSION = "2026-10";

export function getShopifyStoreDomain() {
  const rawDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const domain = rawDomain?.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");

  if (!domain) throw new ShopifyApiError("Missing Shopify configuration: NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN", 503);

  try {
    const parsed = new URL(`https://${domain}`);
    if (parsed.pathname !== "/" || parsed.search || parsed.hash || parsed.username || parsed.password) {
      throw new Error("Store domain must be a hostname");
    }
    return parsed.host;
  } catch {
    throw new ShopifyApiError("NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN must be a valid hostname", 503);
  }
}

export function getShopifyStorefrontConfig() {
  const domain = getShopifyStoreDomain();
  const accessToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;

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
