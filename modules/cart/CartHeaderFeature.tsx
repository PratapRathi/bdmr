"use client";

import { CartHeaderButton } from "@/modules/cart/ui/CartHeaderButton";
import { useCart } from "@/modules/cart/hooks/use-cart";

export function CartHeaderFeature() {
  const { cart, isLoading } = useCart();
  return <CartHeaderButton count={isLoading ? 0 : cart?.totalCount ?? 0} />;
}
