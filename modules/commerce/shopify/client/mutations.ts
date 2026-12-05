import { mutationOptions } from "@tanstack/react-query";
import { commerceApi } from "@/modules/commerce/shopify/client/api";
import { commerceKeys } from "@/lib/tanstack/query-keys";

export const commerceMutations = {
  createCart: () =>
    mutationOptions({
      mutationKey: commerceKeys.createCart(),
      mutationFn: (input: { variantId: string; quantity: number }) => commerceApi.createCart(input.variantId, input.quantity),
    }),
  addCartLines: () =>
    mutationOptions({
      mutationKey: commerceKeys.addCartLines(),
      mutationFn: (input: { cartId: string; lines: Array<{ merchandiseId: string; quantity: number }> }) =>
        commerceApi.addCartLines(input.cartId, input.lines),
    }),
  updateCartLines: () =>
    mutationOptions({
      mutationKey: commerceKeys.updateCartLines(),
      mutationFn: (input: { cartId: string; lines: Array<{ id: string; quantity: number }> }) =>
        commerceApi.updateCartLines(input.cartId, input.lines),
    }),
  removeCartLines: () =>
    mutationOptions({
      mutationKey: commerceKeys.removeCartLines(),
      mutationFn: (input: { cartId: string; lineIds: string[] }) =>
        commerceApi.removeCartLines(input.cartId, input.lineIds),
    }),
};
