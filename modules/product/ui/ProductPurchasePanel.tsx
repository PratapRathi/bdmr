"use client";

import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

type ProductPurchasePanelProps = {
  quantity: number;
  setQuantity: (quantity: number) => void;
  added: boolean;
  canAdd: boolean;
  isAdding: boolean;
  isSignedIn: boolean;
  error: string | null;
  warning: string | null;
  onLogin: () => void;
  onAdd: () => void;
  purchaseNote: string;
  disabledReason?: string | null;
  unavailableAtLocation?: boolean;
};

export function ProductPurchasePanel({ quantity, setQuantity, added, canAdd, isAdding, isSignedIn, error, warning, onLogin, onAdd, purchaseNote, disabledReason, unavailableAtLocation = false }: ProductPurchasePanelProps) {
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Quantity</p>
          <p className="mt-0.5 text-xs text-slate-500">Adjust before adding to your cart</p>
        </div>
        <div className="flex items-center gap-3">
          <Button aria-label="Reduce quantity" variant="outline" size="icon" disabled={!canAdd || isAdding} onClick={() => setQuantity(quantity - 1)}><Minus /></Button>
          <span aria-live="polite" className="min-w-5 text-center font-bold">{quantity}</span>
          <Button aria-label="Increase quantity" variant="outline" size="icon" disabled={!canAdd || isAdding} onClick={() => setQuantity(quantity + 1)}><Plus /></Button>
        </div>
      </div>
      <Button className="h-12 rounded-xl bg-red-600 font-bold text-white hover:bg-red-700" disabled={!canAdd || isAdding} onClick={onAdd}>
        {added ? <Check /> : <ShoppingBag />}
        {isAdding ? "Updating cart…" : added ? "Added to cart" : "Add to cart"}
      </Button>
      {unavailableAtLocation ? (
        <div className="grid justify-items-center gap-2 text-center text-xs text-amber-700" role="status">
          <p>This product is currently unavailable at your location. Please update your location in Profile.</p>
          {isSignedIn ? (
            <Link href="/account" className="font-semibold underline underline-offset-2">Update location in Profile</Link>
          ) : (
            <button type="button" onClick={onLogin} className="font-semibold underline underline-offset-2">Sign in to update your location</button>
          )}
        </div>
      ) : !canAdd && disabledReason ? <p className="text-center text-xs text-amber-700" role="status">{disabledReason}</p> : null}
      {error && <p className="text-center text-xs text-red-600" role="alert">{error}</p>}
      {warning && <p className="text-center text-xs text-amber-700" role="status">{warning}</p>}
      {added && <Link href="/cart" className="text-center text-sm font-semibold text-red-700 underline-offset-4 hover:underline">View cart</Link>}
      <p className="text-center text-xs leading-relaxed text-slate-500">{purchaseNote}</p>
    </div>
  );
}
