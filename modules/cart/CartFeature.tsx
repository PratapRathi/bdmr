"use client";

import { useEffect } from "react";
import { CartView } from "@/modules/cart/ui/CartView";
import { useCart } from "@/modules/cart/hooks/use-cart";

export function CartFeature() {
  const cart = useCart();
  const refresh = cart.refresh;
  const retrySession = cart.retrySession;
  useEffect(() => {
    refresh();
  }, [refresh]);
  return (
    <CartView
      cart={cart.cart}
      isLoading={cart.isLoading}
      isUpdating={cart.isUpdating}
      isMutationPending={cart.isMutationPending}
      isRefreshing={cart.isRefreshing}
      isSessionUnknown={cart.isSessionUnknown}
      error={cart.error}
      notices={[...cart.notices, ...(cart.warning ? [cart.warning] : [])]}
      isSignedIn={cart.isSignedIn}
      onLogin={() => void cart.login()}
      onQuantityChange={(lineId, quantity) => void cart.setQuantity(lineId, quantity).catch(() => undefined)}
      onRemove={(lineId) => void cart.removeItem(lineId).catch(() => undefined)}
      onCheckout={() => void cart.checkout().catch(() => undefined)}
      onRetrySession={() => void retrySession()}
    />
  );
}
