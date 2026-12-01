import type { CommerceCart, CommerceCollection, CommerceProduct, Connection, CustomerAddress, CustomerOrder, CustomerProfile } from "@/modules/commerce/shopify/shared/types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/commerce/${path}`, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? "Commerce request failed");
  }
  return response.json() as Promise<T>;
}
const post = (body: unknown) => ({ method: "POST", body: JSON.stringify(body) });
export const commerceApi = {
  products: (params = "") => request<Connection<CommerceProduct>>(`products${params ? `?${params}` : ""}`),
  product: (handle: string) => request<CommerceProduct | null>(`products/${encodeURIComponent(handle)}`),
  collections: (params = "") => request<Connection<Omit<CommerceCollection, "products">>>(`collections${params ? `?${params}` : ""}`),
  collection: (handle: string) => request<CommerceCollection | null>(`collections/${encodeURIComponent(handle)}`),
  search: (query: string) => request<Connection<CommerceProduct>>(`search?q=${encodeURIComponent(query)}`),
  cart: (id: string) => request<CommerceCart | null>(`cart?id=${encodeURIComponent(id)}`),
  createCart: (variantId: string, quantity = 1) => request<{ id: string; checkoutUrl: string }>("cart", post({ action: "create", variantId, quantity })),
  addCartLines: (cartId: string, lines: Array<{ merchandiseId: string; quantity: number }>) => request<{ id: string; checkoutUrl: string }>("cart", post({ action: "add", cartId, lines })),
  updateCartLines: (cartId: string, lines: Array<{ id: string; quantity: number }>) => request<{ id: string; checkoutUrl: string }>("cart", post({ action: "update", cartId, lines })),
  removeCartLines: (cartId: string, lineIds: string[]) => request<{ id: string; checkoutUrl: string }>("cart", post({ action: "remove", cartId, lineIds })),
  customerProfile: () => request<CustomerProfile>("customer/profile"),
  customerOrders: (params = "") => request<Connection<CustomerOrder>>(`customer/orders${params ? `?${params}` : ""}`),
  customerAddresses: (params = "") => request<Connection<CustomerAddress>>(`customer/addresses${params ? `?${params}` : ""}`),
};
