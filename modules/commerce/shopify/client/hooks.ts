"use client";

import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { commerceQueries } from "@/modules/commerce/shopify/client/queries";

export const useCommerceProducts = (input: { first?: number; after?: string; query?: string; countryCode?: string } = {}) => useQuery(commerceQueries.products(input));
export const useSuspenseCommerceProducts = (input: { first?: number; after?: string; query?: string; countryCode?: string } = {}) => useSuspenseQuery(commerceQueries.products(input));
export const useCommerceProduct = (handle: string, countryCode?: string) => useQuery(commerceQueries.product(handle, countryCode));
export const useSuspenseCommerceProduct = (handle: string, countryCode?: string) => useSuspenseQuery(commerceQueries.product(handle, countryCode));
export const useCommerceCollections = (input: { first?: number; after?: string } = {}) => useQuery(commerceQueries.collections(input));
export const useCommerceSearch = (term: string, countryCode?: string) => useQuery(commerceQueries.search(term, countryCode));
export const useCommerceCart = (scope: string) => useQuery(commerceQueries.cart(scope));
export const useCustomerProfile = () => useQuery(commerceQueries.customerProfile());
export const useCustomerOrders = (after?: string) => useQuery(commerceQueries.customerOrders(after));
export const useCustomerAddresses = (after?: string) => useQuery(commerceQueries.customerAddresses(after));
