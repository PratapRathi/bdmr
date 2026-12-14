"use client";

import { CartHeaderButton } from "@/modules/cart/ui/CartHeaderButton";
import { useCart } from "@/modules/cart/hooks/use-cart";

export function CartHeaderFeature() {
  const { cart } = useCart();
  return <CartHeaderButton count={cart?.totalCount ?? 0} />;
}
