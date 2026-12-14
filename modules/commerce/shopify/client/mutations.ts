import { mutationOptions } from "@tanstack/react-query";
import { commerceApi } from "./api";
import { commerceKeys } from "@/lib/tanstack/query-keys";
import type { CartAction } from "../shared/types";

export const commerceMutations = {
  cart: (scope: string) => mutationOptions({
    mutationKey: commerceKeys.cartMutations(),
    mutationFn: (input: CartAction) => commerceApi.cart(scope, input),
    retry: false,
  }),
};
