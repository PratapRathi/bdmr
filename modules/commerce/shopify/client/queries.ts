import { queryOptions } from "@tanstack/react-query";
import { commerceApi } from "@/modules/commerce/shopify/client/api";
import { commerceKeys } from "@/lib/tanstack/query-keys";
import { getShopifyDefaultCountryCode } from "@/modules/commerce/shopify/shared/config";

export const commerceQueries = {
  products: (input: { first?: number; after?: string; query?: string; countryCode?: string } = {}) =>
    queryOptions({
      queryKey: commerceKeys.productList(input),
      queryFn: () => commerceApi.listProducts(input),
    }),
  product: (handle: string, countryCode = getShopifyDefaultCountryCode()) =>
    queryOptions({ queryKey: commerceKeys.product(handle, countryCode), queryFn: () => commerceApi.getProduct(handle, countryCode) }),
  productDetail: (handle: string, countryCode = getShopifyDefaultCountryCode(), mediaAfter?: string) =>
    queryOptions({
      queryKey: mediaAfter ? [...commerceKeys.productDetail(handle, countryCode), "media", mediaAfter] : commerceKeys.productDetail(handle, countryCode),
      queryFn: () => commerceApi.getProductDetail(handle, countryCode, mediaAfter),
    }),
  productVariant: (handle: string, selectedOptions: Array<{ name: string; value: string }>, countryCode = getShopifyDefaultCountryCode(), enabled = true) =>
    queryOptions({
      queryKey: commerceKeys.productVariant(handle, selectedOptions, countryCode),
      queryFn: () => commerceApi.getProductVariant(handle, selectedOptions, countryCode),
      enabled: enabled && Boolean(handle),
    }),
  collections: (input: { first?: number; after?: string } = {}) =>
    queryOptions({
      queryKey: commerceKeys.collectionList(input),
      queryFn: () => commerceApi.listCollections(input),
    }),
  collection: (handle: string, first = 12, after?: string, countryCode = getShopifyDefaultCountryCode()) =>
    queryOptions({ queryKey: commerceKeys.collection(handle, first, after, countryCode), queryFn: () => commerceApi.getCollection(handle, first, after, countryCode) }),
  search: (term: string, countryCode = getShopifyDefaultCountryCode()) =>
    queryOptions({
      queryKey: commerceKeys.search(term, countryCode),
      queryFn: () => commerceApi.searchProducts(term, 12, countryCode),
      enabled: term.trim().length > 0,
    }),
  cart: (scope: string) =>
    queryOptions({ queryKey: commerceKeys.cart(scope), queryFn: () => commerceApi.cart(scope, { action: "load" }), staleTime: 0, retry: false, refetchOnWindowFocus: true }),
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
