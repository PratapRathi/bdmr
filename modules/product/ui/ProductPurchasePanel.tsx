"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/modules/cart/context/CartProvider";
import type { StoreProduct } from "@/lib/site-data";

export function ProductPurchasePanel({ product }: { product: StoreProduct }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  function addToCart() {
    addItem(product.id, quantity);
    setAdded(true);
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Quantity</p>
          <p className="mt-0.5 text-xs text-slate-500">Adjust before adding to your cart</p>
        </div>
        <div className="flex items-center gap-3">
          <Button aria-label="Reduce quantity" variant="outline" size="icon" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
            <Minus />
          </Button>
          <span aria-live="polite" className="min-w-5 text-center font-bold">{quantity}</span>
          <Button aria-label="Increase quantity" variant="outline" size="icon" onClick={() => setQuantity((value) => value + 1)}>
            <Plus />
          </Button>
        </div>
      </div>
      <Button className="h-12 rounded-xl bg-red-600 font-bold text-white hover:bg-red-700" onClick={addToCart}>
        {added ? <Check /> : <ShoppingBag />}
        {added ? "Added to cart" : "Add to cart"}
      </Button>
      {added && (
        <Link href="/cart" className="text-center text-sm font-semibold text-red-700 underline-offset-4 hover:underline">
          View cart
        </Link>
      )}
      <p className="text-center text-xs leading-relaxed text-slate-500">
        {product.purchaseNote}. Order totals and availability are confirmed with BDMR before checkout.
      </p>
    </div>
  );
}
