"use client";

import { useContext } from "react";
import { CartContext } from "@/modules/cart/context/CartProvider";

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used within CartProvider");
  return cart;
}
