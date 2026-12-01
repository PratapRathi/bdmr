import { queryOptions } from "@tanstack/react-query";
import { commerceApi } from "@/modules/commerce/shopify/client/api";
import { commerceKeys } from "@/lib/tanstack/query-keys";

export const commerceQueries = {
  products: (input: { first?: number; after?: string; query?: string } = {}) => queryOptions({ queryKey: commerceKeys.productList(input), queryFn: () => commerceApi.products(new URLSearchParams(Object.entries(input).filter(([, value]) => value !== undefined) as Array<[string, string]>).toString()) }),
  product: (handle: string) => queryOptions({ queryKey: commerceKeys.product(handle), queryFn: () => commerceApi.product(handle) }),
  collections: (input: { first?: number; after?: string } = {}) => queryOptions({ queryKey: commerceKeys.collectionList(input), queryFn: () => commerceApi.collections(new URLSearchParams(Object.entries(input).filter(([, value]) => value !== undefined) as Array<[string, string]>).toString()) }),
  collection: (handle: string) => queryOptions({ queryKey: commerceKeys.collection(handle), queryFn: () => commerceApi.collection(handle) }),
  search: (term: string) => queryOptions({ queryKey: commerceKeys.search(term), queryFn: () => commerceApi.search(term), enabled: term.trim().length > 0 }),
  cart: (id: string) => queryOptions({ queryKey: commerceKeys.cart(id), queryFn: () => commerceApi.cart(id), enabled: Boolean(id) }),
  customerProfile: () => queryOptions({ queryKey: commerceKeys.profile(), queryFn: commerceApi.customerProfile }),
  customerOrders: (after?: string) => queryOptions({ queryKey: commerceKeys.orders(after), queryFn: () => commerceApi.customerOrders(after ? `after=${encodeURIComponent(after)}` : "") }),
  customerAddresses: (after?: string) => queryOptions({ queryKey: commerceKeys.addresses(after), queryFn: () => commerceApi.customerAddresses(after ? `after=${encodeURIComponent(after)}` : "") }),
};
