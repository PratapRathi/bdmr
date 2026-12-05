"use client";

import { CartView } from "@/modules/cart/ui/CartView";
import { useCart } from "@/modules/cart/hooks/use-cart";

export function CartFeature() {
  const cart = useCart();
  return (
    <CartView
      cart={cart.cart}
      isLoading={cart.isLoading}
      isUpdating={cart.isUpdating}
      error={cart.error}
      onQuantityChange={(lineId, quantity) => void cart.setQuantity(lineId, quantity)}
      onRemove={(lineId) => void cart.removeItem(lineId)}
      onCheckout={cart.checkout}
    />
  );
}
