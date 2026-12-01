import "server-only";

const DEFAULT_API_VERSION = "2026-10";
type GraphQLResponse<T> = { data?: T; errors?: Array<{ message: string }> };

export class ShopifyApiError extends Error {
  constructor(
    message: string,
    readonly status = 502,
  ) {
    super(message);
    this.name = "ShopifyApiError";
  }
}

function requireEnv(name: string, value?: string) {
  if (!value) throw new ShopifyApiError(`Missing Shopify configuration: ${name}`, 503);
  return value;
}

export function getShopifyConfig() {
  const domain = requireEnv("SHOPIFY_STORE_DOMAIN", process.env.SHOPIFY_STORE_DOMAIN)
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  return { domain, apiVersion: process.env.SHOPIFY_API_VERSION || DEFAULT_API_VERSION };
}

export async function storefrontGraphQL<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const { domain, apiVersion } = getShopifyConfig();
  const token = requireEnv("SHOPIFY_STOREFRONT_ACCESS_TOKEN", process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN);
  return graphQL<T>(`https://${domain}/api/${apiVersion}/graphql.json`, query, variables, {
    "X-Shopify-Storefront-Access-Token": token,
  });
}

export async function customerGraphQL<T>(
  accessToken: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const { domain } = getShopifyConfig();
  const response = await fetch(`https://${domain}/.well-known/customer-account-api`, { next: { revalidate: 3600 } });
  if (!response.ok) throw new ShopifyApiError("Could not discover Shopify Customer Account API");
  const discovery = (await response.json()) as { graphql_api?: string; graphql_api_url?: string };
  const endpoint = discovery.graphql_api ?? discovery.graphql_api_url;
  if (!endpoint) throw new ShopifyApiError("Customer Account API discovery did not return a GraphQL endpoint");
  return graphQL<T>(endpoint, query, variables, { Authorization: `Bearer ${accessToken}` });
}

async function graphQL<T>(
  url: string,
  query: string,
  variables: Record<string, unknown> | undefined,
  headers: Record<string, string>,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
  } catch {
    throw new ShopifyApiError("Shopify is temporarily unreachable");
  }
  if (!response.ok)
    throw new ShopifyApiError("Shopify request failed", response.status === 401 ? 502 : response.status);
  const result = (await response.json()) as GraphQLResponse<T>;
  if (result.errors?.length) throw new ShopifyApiError(result.errors.map((error) => error.message).join("; "));
  if (!result.data) throw new ShopifyApiError("Shopify returned an empty response");
  return result.data;
}
