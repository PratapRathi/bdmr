import type {
  Connection,
  CartAction,
  CartSnapshot,
  CommerceProduct,
  CustomerAddress,
  CustomerOrder,
  CustomerProfile,
  CustomerProfileFieldError,
  CustomerProfileUpdateInput,
} from "@/modules/commerce/shopify/shared/types";
import { createStorefrontCommerceService } from "@/modules/commerce/shopify/shared/storefront-service";
import { storefrontGraphQL } from "@/modules/commerce/shopify/client/storefront-client";

async function requestCustomer<T>(path: string): Promise<T> {
  const response = await fetch(`/api/commerce/customer/${path}`, {
    headers: { Accept: "application/json" },
    credentials: "same-origin",
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? "Customer request could not be completed");
  }
  return response.json() as Promise<T>;
}

async function requestSearchSuggestions(query: string, first = 5, signal?: AbortSignal): Promise<Connection<CommerceProduct>> {
  const params = new URLSearchParams({ q: query, first: String(first) });
  const response = await fetch(`/api/commerce/search?${params.toString()}`, {
    headers: { Accept: "application/json" },
    credentials: "same-origin",
    cache: "no-store",
    signal,
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? "Product suggestions could not be loaded");
  }
  return response.json() as Promise<Connection<CommerceProduct>>;
}

async function updateCustomerProfile(input: CustomerProfileUpdateInput): Promise<{
  profile: CustomerProfile;
  errors: CustomerProfileFieldError[];
}> {
  const response = await fetch("/api/commerce/customer/profile", {
    method: "PATCH",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? "Profile changes could not be saved");
  }
  return response.json() as Promise<{ profile: CustomerProfile; errors: CustomerProfileFieldError[] }>;
}

const storefrontService = createStorefrontCommerceService(storefrontGraphQL);

export const commerceApi = {
  listProducts: storefrontService.listProducts,
  getProduct: storefrontService.getProduct,
  getProductDetail: storefrontService.getProductDetail,
  getProductVariant: storefrontService.getProductVariant,
  listCollections: storefrontService.listCollections,
  getCollection: storefrontService.getCollection,
  searchProducts: storefrontService.searchProducts,
  searchSuggestions: requestSearchSuggestions,
  cart: requestCart,
  customerProfile: () => requestCustomer<CustomerProfile>("profile"),
  updateCustomerProfile,
  customerOrders: (after?: string) =>
    requestCustomer<Connection<CustomerOrder>>(`orders${after ? `?after=${encodeURIComponent(after)}` : ""}`),
  customerAddresses: (after?: string) =>
    requestCustomer<Connection<CustomerAddress>>(`addresses${after ? `?after=${encodeURIComponent(after)}` : ""}`),
};

// Serialize load/merge/mutations within a tab and, where available, between tabs.
let cartQueue: Promise<unknown> = Promise.resolve();
function requestCart(scope: string, action: CartAction): Promise<CartSnapshot> {
  const perform = async () => {
    let legacyCartId: string | undefined;
    if (action.action === "load") {
      try { legacyCartId = localStorage.getItem("bdmr-shopify-cart-id-v1") || undefined; } catch { /* Storage may be disabled. */ }
    }
    const response = await fetch("/api/commerce/cart", {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ ...action, scope, ...(legacyCartId ? { legacyCartId } : {}) }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Your cart could not be updated. Please try again.");
    if (legacyCartId) { try { localStorage.removeItem("bdmr-shopify-cart-id-v1"); } catch { /* Storage may be disabled. */ } }
    return data as CartSnapshot;
  };
  const run = async () => typeof navigator !== "undefined" && navigator.locks
    ? navigator.locks.request("bdmr-cart", perform) : perform();
  const next = cartQueue.then(run, run);
  cartQueue = next.catch(() => undefined);
  return next;
}
