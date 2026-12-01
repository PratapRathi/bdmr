"use client";

import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { commerceQueries } from "@/modules/commerce/shopify/client/queries";

export const useCommerceProducts = (input: { first?: number; after?: string; query?: string } = {}) => useQuery(commerceQueries.products(input));
export const useSuspenseCommerceProducts = (input: { first?: number; after?: string; query?: string } = {}) => useSuspenseQuery(commerceQueries.products(input));
export const useCommerceProduct = (handle: string) => useQuery(commerceQueries.product(handle));
export const useSuspenseCommerceProduct = (handle: string) => useSuspenseQuery(commerceQueries.product(handle));
export const useCommerceCollections = (input: { first?: number; after?: string } = {}) => useQuery(commerceQueries.collections(input));
export const useCommerceSearch = (term: string) => useQuery(commerceQueries.search(term));
export const useCommerceCart = (id: string) => useQuery(commerceQueries.cart(id));
export const useCustomerProfile = () => useQuery(commerceQueries.customerProfile());
export const useCustomerOrders = (after?: string) => useQuery(commerceQueries.customerOrders(after));
export const useCustomerAddresses = (after?: string) => useQuery(commerceQueries.customerAddresses(after));
