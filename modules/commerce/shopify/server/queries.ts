import "server-only";
import { queryOptions } from "@tanstack/react-query";
import { commerceKeys } from "@/lib/tanstack/query-keys";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import { getBrandDetails, getMainMenu } from "@/modules/commerce/shopify/server/client";
import { getShopifyDefaultCountryCode } from "@/modules/commerce/shopify/shared/config";

export const serverCommerceQueries = {
  mainMenu: () =>
    queryOptions({
      queryKey: commerceKeys.mainMenu(),
      queryFn: () => getMainMenu(),
      staleTime: 5 * 60 * 1000,
    }),
    brandDetails: () => queryOptions({
      queryKey: commerceKeys.brandDetails(),
      queryFn: () => getBrandDetails(),
      staleTime: 5 * 60 * 1000,
    }),
  products: (input: { first?: number; after?: string; query?: string; countryCode?: string } = {}) =>
    queryOptions({
      queryKey: commerceKeys.productList(input),
      queryFn: () => shopifyCommerceService.listProducts(input),
    }),
  product: (handle: string, countryCode = getShopifyDefaultCountryCode()) =>
    queryOptions({ queryKey: commerceKeys.product(handle, countryCode), queryFn: () => shopifyCommerceService.getProduct(handle, countryCode) }),
  collections: (input: { first?: number; after?: string } = {}) =>
    queryOptions({
      queryKey: commerceKeys.collectionList(input),
      queryFn: () => shopifyCommerceService.listCollections(input),
    }),
  collection: (handle: string, first = 12, after?: string, countryCode = getShopifyDefaultCountryCode()) =>
    queryOptions({
      queryKey: commerceKeys.collection(handle, first, after, countryCode),
      queryFn: () => shopifyCommerceService.getCollection(handle, first, after, countryCode),
    }),
  search: (term: string, countryCode = getShopifyDefaultCountryCode()) =>
    queryOptions({ queryKey: commerceKeys.search(term, countryCode), queryFn: () => shopifyCommerceService.searchProducts(term, 12, countryCode) }),
};
