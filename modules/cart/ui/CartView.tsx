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
  isMutationPending: boolean;
  isRefreshing: boolean;
  isSessionUnknown: boolean;
  error: string | null;
  notices: string[];
  isSignedIn: boolean;
  onLogin: () => void;
  onQuantityChange: (lineId: string, quantity: number) => void;
  onRemove: (lineId: string) => void;
  onCheckout: () => void;
  onRetrySession: () => void;
};

function formatMoney(money: CartMoneyViewModel) {
  const amount = Number(money.amount);
  if (!Number.isFinite(amount)) return `${money.amount} ${money.currencyCode}`;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: money.currencyCode }).format(amount);
}

export function CartView({ cart, isLoading, isUpdating, isMutationPending, isRefreshing, isSessionUnknown, error, notices, isSignedIn, onLogin, onQuantityChange, onRemove, onCheckout, onRetrySession }: CartViewProps) {
  if (isLoading) {
    if (isSessionUnknown) {
      return (
        <div className="grid justify-items-center gap-3 py-16 text-center">
          <p role="status" className="text-sm text-slate-500">We couldn’t verify your account session, so your cart is paused.</p>
          <Button variant="outline" onClick={onRetrySession}>Check again</Button>
        </div>
      );
    }
    return (
      <div role="status" aria-label="Loading cart" className="grid gap-6 py-4 animate-pulse lg:grid-cols-[1fr_330px]">
        <span className="sr-only">Loading your Shopify cart…</span>
        <div className="grid gap-3">
          {[0, 1].map((item) => (
            <div key={item} className="grid min-h-40 grid-cols-[88px_1fr] gap-4 rounded-2xl border border-slate-200 p-4 sm:grid-cols-[112px_1fr]">
              <div className="aspect-square rounded-xl bg-slate-100" />
              <div className="grid content-center gap-3"><div className="h-5 w-2/3 rounded bg-slate-100" /><div className="h-4 w-1/3 rounded bg-slate-100" /><div className="h-5 w-1/4 rounded bg-slate-100" /></div>
            </div>
          ))}
        </div>
        <div className="min-h-56 rounded-2xl border border-slate-200 p-6"><div className="h-6 w-1/2 rounded bg-slate-100" /><div className="mt-8 grid gap-5"><div className="h-4 rounded bg-slate-100" /><div className="h-4 rounded bg-slate-100" /><div className="h-11 rounded-xl bg-slate-100" /></div></div>
      </div>
    );
  }

  return (
    <div>
      {isRefreshing && <p role="status" className="mb-3 text-right text-xs text-slate-500">Refreshing your cart…</p>}
      {!isSignedIn && <div className="mb-4 flex justify-end"><Button variant="outline" disabled={isUpdating} onClick={onLogin}>Sign in to save your cart</Button></div>}
      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
      {notices.length > 0 && <div className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">{notices.map((notice) => <p key={notice}>{notice}</p>)}</div>}
      {!cart?.lines.length ? (
        <div className="rounded-3xl border border-dashed border-slate-300 px-5 py-16 text-center">
          <ShoppingBag className="mx-auto text-red-600" size={38} />
          <h2 className="mt-4 text-2xl font-black">Your cart is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">Explore BDMR cricket gear and add the products you need to your bag.</p>
          <Button nativeButton={false} className="mt-6 rounded-full bg-red-600 px-6 text-white hover:bg-red-700" render={<Link href="/#featured" />}>Explore products</Button>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_330px]">
          <div className="grid gap-3">
            {cart.lines.map((line) => {
              return (
                <Card key={line.id} className="rounded-2xl border-slate-200 py-0 shadow-none">
                  <CardContent className="grid grid-cols-[88px_1fr] gap-4 p-3 sm:grid-cols-[112px_1fr] sm:p-4">
                    <Link href={line.href} className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
                      {line.imageUrl && <Image src={line.imageUrl} alt={line.imageAlt} fill unoptimized sizes="112px" className="object-contain p-2" />}
                    </Link>
                    <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <Link href={line.href} className="line-clamp-2 font-bold hover:text-red-700">{line.title}</Link>
                        <p className="mt-1 truncate text-xs text-slate-500">{line.variantTitle}</p>
                        <p className="mt-2 text-sm font-extrabold">{formatMoney(line.unitPrice)}</p>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="flex items-center gap-2 rounded-full border border-slate-200 p-1">
                          <Button aria-label={`Reduce ${line.title} quantity`} disabled={isUpdating} variant="ghost" size="icon-sm" onClick={() => onQuantityChange(line.id, line.quantity - 1)}><Minus /></Button>
                          <span className="min-w-5 text-center text-sm font-bold">{line.quantity}</span>
                          <Button aria-label={`Increase ${line.title} quantity`} disabled={isUpdating || line.quantity >= 100} variant="ghost" size="icon-sm" onClick={() => onQuantityChange(line.id, line.quantity + 1)}><Plus /></Button>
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
              <div className="mt-2 flex justify-between gap-3 text-sm"><span className="text-slate-600">Estimated total</span><span className="font-extrabold">{formatMoney(cart.total)}</span></div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">Shipping, taxes and discounts are confirmed at checkout. You can review your delivery address and payment before placing your order.</p>
              <Button className="mt-5 h-11 w-full rounded-xl bg-red-600 font-bold text-white hover:bg-red-700" disabled={isUpdating} onClick={onCheckout}>{isMutationPending ? "Updating cart…" : "Continue to checkout"}</Button>
              <Link href="/" className="mt-4 block text-center text-sm font-semibold text-slate-600 hover:text-red-700">Continue shopping</Link>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
