export class ShopifyApiError extends Error {
  constructor(
    message: string,
    readonly status = 502,
  ) {
    super(message);
    this.name = "ShopifyApiError";
  }
}

type ShopifyGraphQLError = { message?: string };
type ShopifyGraphQLResponse<T> = {
  data?: T | null;
  errors?: {
    networkStatusCode?: number;
    message?: string;
    graphQLErrors?: ShopifyGraphQLError[];
  };
};

export function unwrapShopifyResponse<T>(response: ShopifyGraphQLResponse<T>): T {
  if (response.errors) {
    const responseStatus = response.errors.networkStatusCode ?? 502;
    const status = responseStatus === 401 || responseStatus < 400 ? 502 : responseStatus;
    const graphQLError = response.errors.graphQLErrors
      ?.map((error) => error.message)
      .filter(Boolean)
      .join("; ");
    throw new ShopifyApiError(graphQLError || response.errors.message || "Shopify request failed", status);
  }

  if (response.data === undefined || response.data === null) {
    throw new ShopifyApiError("Shopify returned an empty response");
  }
  return response.data;
}

export async function executeShopifyRequest<T>(
  request: () => Promise<ShopifyGraphQLResponse<T>>,
): Promise<T> {
  try {
    return unwrapShopifyResponse(await request());
  } catch (error) {
    if (error instanceof ShopifyApiError) throw error;
    throw new ShopifyApiError("Shopify is temporarily unreachable");
  }
}
