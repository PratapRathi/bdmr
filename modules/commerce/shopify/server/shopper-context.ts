import "server-only";
import { getAuthenticatedCustomerToken } from "@/modules/auth/server/customer-token";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import { getShopifyDefaultCountryCode, normalizeShopifyCountryCode } from "@/modules/commerce/shopify/shared/config";

const trustedCountryHeaders = ["x-vercel-ip-country", "cf-ipcountry", "cloudfront-viewer-country"];
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryCode(value: string | null | undefined) {
  const normalized = value?.trim().toUpperCase();
  if (!normalized || !/^[A-Z]{2}$/.test(normalized)) return null;
  try {
    const regionName = regionNames.of(normalized);
    if (!regionName || regionName === normalized || regionName === "Unknown Region") return null;
  } catch {
    return null;
  }
  return normalizeShopifyCountryCode(normalized);
}

export function getTrustedShopperCountryCode(requestHeaders: Headers) {
  for (const header of trustedCountryHeaders) {
    const resolved = countryCode(requestHeaders.get(header));
    if (resolved) return resolved;
  }
  return null;
}

export function resolveShopperCountryCode(requestHeaders: Headers, customerCountryCode?: string | null) {
  return countryCode(customerCountryCode) ?? getTrustedShopperCountryCode(requestHeaders) ?? getShopifyDefaultCountryCode();
}

export async function getShopperCountryCode(requestHeaders: Headers) {
  const token = await getAuthenticatedCustomerToken(requestHeaders);
  if (!token) return resolveShopperCountryCode(requestHeaders);

  try {
    const profile = await shopifyCommerceService.getCustomerProfile(token);
    return resolveShopperCountryCode(requestHeaders, profile.defaultAddress?.countryCode);
  } catch {
    return resolveShopperCountryCode(requestHeaders);
  }
}
