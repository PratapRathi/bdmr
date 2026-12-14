import { ShopifyApiError } from "@/modules/commerce/shopify/shared/errors";

export const DEFAULT_SHOPIFY_API_VERSION = "2026-10";
export const DEFAULT_SHOPIFY_COUNTRY_CODE = "IN";

export function getShopifyDefaultCountryCode() {
  const countryCode = process.env.NEXT_PUBLIC_SHOPIFY_COUNTRY_CODE?.trim().toUpperCase() || DEFAULT_SHOPIFY_COUNTRY_CODE;
  if (!/^[A-Z]{2}$/.test(countryCode)) {
    throw new ShopifyApiError("NEXT_PUBLIC_SHOPIFY_COUNTRY_CODE must be an ISO 3166-1 alpha-2 code", 503);
  }
  return countryCode;
}

export function normalizeShopifyCountryCode(countryCode?: string | null) {
  const normalized = countryCode?.trim().toUpperCase();
  return normalized && /^[A-Z]{2}$/.test(normalized) ? normalized : getShopifyDefaultCountryCode();
}

export type ShopifyProductMetafieldIdentifier = { namespace: string; key: string };

export function getShopifyProductMetafieldIdentifiers(): ShopifyProductMetafieldIdentifier[] {
  const configured = process.env.NEXT_PUBLIC_SHOPIFY_PRODUCT_METAFIELD_IDENTIFIERS;
  if (!configured) return [];

  const seen = new Set<string>();
  return configured
    .split(",")
    .map((entry) => {
      const separator = entry.indexOf(".");
      if (separator <= 0 || separator === entry.length - 1) return null;
      const namespace = entry.slice(0, separator).trim();
      const key = entry.slice(separator + 1).trim();
      if (!namespace || !key) return null;
      const identifier = `${namespace}.${key}`;
      if (seen.has(identifier)) return null;
      seen.add(identifier);
      return { namespace, key };
    })
    .filter((identifier): identifier is ShopifyProductMetafieldIdentifier => identifier !== null)
    .slice(0, 250);
}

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
