"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/modules/cart/context/CartProvider";

export function CartHeaderButton() {
  const { totalCount } = useCart();

  return (
    <Link
      aria-label={"Shopping cart, " + totalCount + " items"}
      href="/cart"
      className="relative inline-flex size-10 items-center justify-center rounded-full hover:bg-white/10"
    >
      <ShoppingCart size={20} />
      <span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-red-600 text-[9px] font-bold">
        {totalCount}
      </span>
    </Link>
  );
}
