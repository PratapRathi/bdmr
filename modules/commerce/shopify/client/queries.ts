import { queryOptions } from "@tanstack/react-query";
import { commerceApi } from "@/modules/commerce/shopify/client/api";
import { commerceKeys } from "@/lib/tanstack/query-keys";

export const commerceQueries = {
  products: (input: { first?: number; after?: string; query?: string } = {}) =>
    queryOptions({
      queryKey: commerceKeys.productList(input),
      queryFn: () => commerceApi.listProducts(input),
    }),
  product: (handle: string) =>
    queryOptions({ queryKey: commerceKeys.product(handle), queryFn: () => commerceApi.getProduct(handle) }),
  productDetail: (handle: string, mediaAfter?: string) =>
    queryOptions({
      queryKey: mediaAfter ? [...commerceKeys.productDetail(handle), "media", mediaAfter] : commerceKeys.productDetail(handle),
      queryFn: () => commerceApi.getProductDetail(handle, mediaAfter),
    }),
  productVariant: (handle: string, selectedOptions: Array<{ name: string; value: string }>, enabled = true) =>
    queryOptions({
      queryKey: commerceKeys.productVariant(handle, selectedOptions),
      queryFn: () => commerceApi.getProductVariant(handle, selectedOptions),
      enabled: enabled && Boolean(handle),
    }),
  collections: (input: { first?: number; after?: string } = {}) =>
    queryOptions({
      queryKey: commerceKeys.collectionList(input),
      queryFn: () => commerceApi.listCollections(input),
    }),
  collection: (handle: string, first = 12, after?: string) =>
    queryOptions({ queryKey: commerceKeys.collection(handle, first, after), queryFn: () => commerceApi.getCollection(handle, first, after) }),
  search: (term: string) =>
    queryOptions({
      queryKey: commerceKeys.search(term),
      queryFn: () => commerceApi.searchProducts(term),
      enabled: term.trim().length > 0,
    }),
  cart: (id: string) =>
    queryOptions({ queryKey: commerceKeys.cart(id), queryFn: () => commerceApi.getCart(id), enabled: Boolean(id) }),
  customerProfile: () => queryOptions({ queryKey: commerceKeys.profile(), queryFn: commerceApi.customerProfile }),
  customerOrders: (after?: string) =>
    queryOptions({
      queryKey: commerceKeys.orders(after),
      queryFn: () => commerceApi.customerOrders(after),
    }),
  customerAddresses: (after?: string) =>
    queryOptions({
      queryKey: commerceKeys.addresses(after),
      queryFn: () => commerceApi.customerAddresses(after),
    }),
};
