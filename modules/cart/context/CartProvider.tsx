"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { LocalCartLine } from "@/modules/cart/types";

const CART_STORAGE_KEY = "bdmr-cart-v1";

type CartContextValue = {
  items: LocalCartLine[];
  totalCount: number;
  isReady: boolean;
  addItem: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): LocalCartLine[] {
  try {
    const saved = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    const value: unknown = JSON.parse(saved);
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is LocalCartLine =>
      typeof item?.productId === "string" &&
      Number.isInteger(item?.quantity) &&
      item.quantity > 0
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<LocalCartLine[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setItems(readStoredCart());
      setIsReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Keep the in-memory cart available when browser storage is unavailable.
    }
  }, [items, isReady]);

  const addItem = useCallback((productId: string, quantity = 1) => {
    const safeQuantity = Math.max(1, Math.floor(quantity));
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (!existing) return [...current, { productId, quantity: safeQuantity }];
      return current.map((item) =>
        item.productId === productId ? { ...item, quantity: item.quantity + safeQuantity } : item
      );
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const safeQuantity = Math.max(0, Math.floor(quantity));
    setItems((current) => safeQuantity === 0
      ? current.filter((item) => item.productId !== productId)
      : current.map((item) => item.productId === productId ? { ...item, quantity: safeQuantity } : item)
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const totalCount = items.reduce((count, item) => count + item.quantity, 0);
  const value = useMemo(
    () => ({ items, totalCount, isReady, addItem, setQuantity, removeItem, clearCart }),
    [items, totalCount, isReady, addItem, setQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
