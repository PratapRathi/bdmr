"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CartMoneyViewModel, CartViewModel } from "@/modules/cart/types";

type CartViewProps = {
  cart: CartViewModel | null;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;
  onQuantityChange: (lineId: string, quantity: number) => void;
  onRemove: (lineId: string) => void;
  onCheckout: () => void;
};

function formatMoney(money: CartMoneyViewModel) {
  const amount = Number(money.amount);
  if (!Number.isFinite(amount)) return `${money.amount} ${money.currencyCode}`;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: money.currencyCode }).format(amount);
}

export function CartView({ cart, isLoading, isUpdating, error, onQuantityChange, onRemove, onCheckout }: CartViewProps) {
  if (isLoading) {
    return <p role="status" className="py-16 text-center text-sm text-slate-500">Loading your Shopify cart…</p>;
  }

  return (
    <div>
      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
      {!cart?.lines.length ? (
        <div className="rounded-3xl border border-dashed border-slate-300 px-5 py-16 text-center">
          <ShoppingBag className="mx-auto text-red-600" size={38} />
          <h2 className="mt-4 text-2xl font-black">Your cart is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">Explore BDMR cricket gear and add the products you need to your bag.</p>
          <Button className="mt-6 rounded-full bg-red-600 px-6 text-white hover:bg-red-700" render={<Link href="/#featured" />}>Explore products</Button>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_330px]">
          <div className="grid gap-3">
            {cart.lines.map((line) => {
              return (
                <Card key={line.id} className="rounded-2xl border-slate-200 py-0 shadow-none">
                  <CardContent className="grid grid-cols-[88px_1fr] gap-4 p-3 sm:grid-cols-[112px_1fr] sm:p-4">
                    {line.href ? (
                      <Link href={line.href} className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
                        {line.imageUrl && <Image src={line.imageUrl} alt={line.imageAlt} fill unoptimized sizes="112px" className="object-contain p-2" />}
                      </Link>
                    ) : (
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
                        {line.imageUrl && <Image src={line.imageUrl} alt={line.imageAlt} fill unoptimized sizes="112px" className="object-contain p-2" />}
                      </div>
                    )}
                    <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        {line.href ? <Link href={line.href} className="line-clamp-2 font-bold hover:text-red-700">{line.title}</Link> : <p className="line-clamp-2 font-bold">{line.title}</p>}
                        <p className="mt-1 truncate text-xs text-slate-500">{line.variantTitle}</p>
                        <p className="mt-2 text-sm font-extrabold">{formatMoney(line.unitPrice)}</p>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="flex items-center gap-2 rounded-full border border-slate-200 p-1">
                          <Button aria-label={`Reduce ${line.title} quantity`} disabled={isUpdating} variant="ghost" size="icon-sm" onClick={() => onQuantityChange(line.id, line.quantity - 1)}><Minus /></Button>
                          <span className="min-w-5 text-center text-sm font-bold">{line.quantity}</span>
                          <Button aria-label={`Increase ${line.title} quantity`} disabled={isUpdating} variant="ghost" size="icon-sm" onClick={() => onQuantityChange(line.id, line.quantity + 1)}><Plus /></Button>
                        </div>
                        <Button aria-label={`Remove ${line.title}`} disabled={isUpdating} variant="ghost" size="icon" className="text-slate-500 hover:text-red-700" onClick={() => onRemove(line.id)}><Trash2 /></Button>
                      </div>
                    </div>
                    <p className="col-span-2 text-right text-xs text-slate-500">Line total: {formatMoney(line.lineTotal)}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <Card className="rounded-2xl border-slate-200 py-0 shadow-none lg:sticky lg:top-6">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-lg font-extrabold">Order summary</h2>
              <div className="mt-4 flex justify-between gap-3 border-b border-slate-200 pb-4 text-sm"><span className="text-slate-600">Items</span><span className="font-bold">{cart.totalCount}</span></div>
              <div className="mt-4 flex justify-between gap-3 text-sm"><span className="text-slate-600">Subtotal</span><span className="font-extrabold">{formatMoney(cart.subtotal)}</span></div>
              <div className="mt-2 flex justify-between gap-3 text-sm"><span className="text-slate-600">Total</span><span className="font-extrabold">{formatMoney(cart.total)}</span></div>
              <Button className="mt-5 h-11 w-full rounded-xl bg-red-600 font-bold text-white hover:bg-red-700" disabled={isUpdating} onClick={onCheckout}>Continue to Shopify checkout</Button>
              <Link href="/" className="mt-4 block text-center text-sm font-semibold text-slate-600 hover:text-red-700">Continue shopping</Link>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
