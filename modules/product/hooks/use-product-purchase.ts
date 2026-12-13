"use client";

import { useState } from "react";
import { useCart } from "@/modules/cart/hooks/use-cart";

export function useProductPurchase(variantId?: string, canPurchase = Boolean(variantId)) {
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);
  const [addedVariantId, setAddedVariantId] = useState<string | null>(null);
  const added = Boolean(variantId && addedVariantId === variantId);

  async function addToCart() {
    setAddedVariantId(null);
    if (!variantId) return;
    try {
      await cart.addItem(variantId, quantity);
      setAddedVariantId(variantId);
    } catch {
      setAddedVariantId(null);
    }
  }

  return {
    quantity,
    setQuantity: (nextQuantity: number) => setQuantity(Math.max(1, Math.floor(nextQuantity))),
    added,
    canAdd: Boolean(variantId) && canPurchase,
    isAdding: cart.isUpdating,
    error: cart.error,
    onAdd: addToCart,
  };
}
