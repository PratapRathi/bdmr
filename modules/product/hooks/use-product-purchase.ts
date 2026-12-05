"use client";

import { useState } from "react";
import type { StoreProduct } from "@/lib/site-data";
import { useCart } from "@/modules/cart/hooks/use-cart";

export function useProductPurchase(product: StoreProduct) {
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const variantId = product.commerceIds?.variantId;

  async function addToCart() {
    setAdded(false);
    if (!variantId) return;
    try {
      await cart.addItem(variantId, quantity);
      setAdded(true);
    } catch {
      setAdded(false);
    }
  }

  return {
    quantity,
    setQuantity: (nextQuantity: number) => setQuantity(Math.max(1, Math.floor(nextQuantity))),
    added,
    canAdd: Boolean(variantId),
    isAdding: cart.isUpdating,
    error: cart.error,
    onAdd: addToCart,
  };
}
