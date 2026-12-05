"use client";

import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { commerceMutations } from "@/modules/commerce/shopify/client/mutations";
import { commerceQueries } from "@/modules/commerce/shopify/client/queries";
import { commerceKeys } from "@/lib/tanstack/query-keys";
import type { CommerceCart } from "@/modules/commerce/shopify/shared/types";
import type { CartViewModel } from "@/modules/cart/types";
import { storeProducts } from "@/lib/site-data";

const CART_ID_STORAGE_KEY = "bdmr-shopify-cart-id-v1";

export type CartContextValue = {
  cart: CartViewModel | null;
  isReady: boolean;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  setQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  checkout: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Your cart could not be updated. Please try again.";
}

function toCartViewModel(cart: CommerceCart): CartViewModel {
  return {
    checkoutUrl: cart.checkoutUrl,
    totalCount: cart.totalQuantity,
    subtotal: cart.cost.subtotalAmount,
    total: cart.cost.totalAmount,
    lines: cart.lines.map((line) => {
      const localProduct = storeProducts.find((product) => product.commerceIds?.productId === line.merchandise.product.id || product.commerceIds?.variantId === line.merchandise.id);
      return {
        id: line.id,
        quantity: line.quantity,
        title: line.merchandise.product.title,
        href: localProduct ? `/products/${localProduct.id}` : null,
        variantTitle: line.merchandise.title,
        imageUrl: line.merchandise.product.featuredImage?.url ?? null,
        imageAlt: line.merchandise.product.featuredImage?.altText ?? line.merchandise.product.title,
        unitPrice: line.cost.amountPerQuantity,
        lineTotal: line.cost.totalAmount,
      };
    }),
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [cartId, setCartId] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const createCartMutation = useMutation(commerceMutations.createCart());
  const addCartLinesMutation = useMutation(commerceMutations.addCartLines());
  const updateCartLinesMutation = useMutation(commerceMutations.updateCartLines());
  const removeCartLinesMutation = useMutation(commerceMutations.removeCartLines());
  const cartQuery = useQuery({
    ...commerceQueries.cart(cartId),
    enabled: isReady && Boolean(cartId),
  });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        setCartId(window.localStorage.getItem(CART_ID_STORAGE_KEY) ?? "");
      } catch {
        setCartId("");
      }
      setIsReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const storeCartId = useCallback((id: string) => {
    setCartId(id);
    try {
      window.localStorage.setItem(CART_ID_STORAGE_KEY, id);
    } catch {
      // Keep the Shopify cart usable for this browser session if storage is unavailable.
    }
  }, []);

  const refreshCart = useCallback(async (id: string) => {
    await queryClient.invalidateQueries({ queryKey: commerceKeys.cart(id) });
  }, [queryClient]);

  const runAction = useCallback(async (action: () => Promise<void>) => {
    setActionError(null);
    setIsUpdating(true);
    try {
      await action();
    } catch (error) {
      setActionError(errorMessage(error));
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, []);

  const addItem = useCallback((variantId: string, quantity = 1) => runAction(async () => {
    if (!variantId) throw new Error("This product is not linked to a Shopify variant yet.");
    const safeQuantity = Math.max(1, Math.floor(quantity));
    if (cartId) {
      await addCartLinesMutation.mutateAsync({ cartId, lines: [{ merchandiseId: variantId, quantity: safeQuantity }] });
      await refreshCart(cartId);
      return;
    }
    const createdCart = await createCartMutation.mutateAsync({ variantId, quantity: safeQuantity });
    storeCartId(createdCart.id);
    await refreshCart(createdCart.id);
  }), [addCartLinesMutation, cartId, createCartMutation, refreshCart, runAction, storeCartId]);

  const removeItem = useCallback((lineId: string) => runAction(async () => {
    if (!cartId) return;
    await removeCartLinesMutation.mutateAsync({ cartId, lineIds: [lineId] });
    await refreshCart(cartId);
  }), [cartId, refreshCart, removeCartLinesMutation, runAction]);

  const setQuantity = useCallback((lineId: string, quantity: number) => runAction(async () => {
    if (!cartId) return;
    if (quantity <= 0) {
      await removeCartLinesMutation.mutateAsync({ cartId, lineIds: [lineId] });
    } else {
      await updateCartLinesMutation.mutateAsync({ cartId, lines: [{ id: lineId, quantity: Math.floor(quantity) }] });
    }
    await refreshCart(cartId);
  }), [cartId, refreshCart, removeCartLinesMutation, runAction, updateCartLinesMutation]);

  const checkout = useCallback(() => {
    const checkoutUrl = cartQuery.data?.checkoutUrl;
    if (!checkoutUrl) {
      setActionError("Your Shopify checkout is not available yet. Please try again.");
      return;
    }
    window.location.assign(checkoutUrl);
  }, [cartQuery.data?.checkoutUrl]);

  const value = useMemo<CartContextValue>(() => ({
    cart: cartQuery.data ? toCartViewModel(cartQuery.data) : null,
    isReady,
    isLoading: !isReady || (Boolean(cartId) && cartQuery.isPending),
    isUpdating,
    error: actionError ?? (cartQuery.error ? errorMessage(cartQuery.error) : null),
    addItem,
    setQuantity,
    removeItem,
    checkout,
  }), [actionError, addItem, cartId, cartQuery.data, cartQuery.error, cartQuery.isPending, checkout, isReady, isUpdating, removeItem, setQuantity]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
