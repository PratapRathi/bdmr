"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { storeProducts } from "@/lib/site-data";
import { useCart } from "@/modules/cart/context/CartProvider";

function unitPrice(priceLabel: string) {
  if (!priceLabel.startsWith("₹")) return undefined;
  const value = Number(priceLabel.replace(/[^0-9]/g, ""));
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

function formatRupees(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function CartContents() {
  const { items, isReady, setQuantity, removeItem } = useCart();
  const lines = items.flatMap((line) => {
    const product = storeProducts.find((item) => item.id === line.productId);
    return product ? [{ ...line, product, unitPrice: unitPrice(product.priceLabel) }] : [];
  });
  const pricedSubtotal = lines.reduce((sum, line) => sum + (line.unitPrice ?? 0) * line.quantity, 0);
  const quoteCount = lines.filter((line) => line.unitPrice === undefined).length;

  if (!isReady) {
    return <p role="status" className="py-16 text-center text-sm text-slate-500">Loading your bag…</p>;
  }

  if (!lines.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 px-5 py-16 text-center">
        <ShoppingBag className="mx-auto text-red-600" size={38} />
        <h2 className="mt-4 text-2xl font-black">Your cart is empty</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">Explore BDMR cricket gear and add the products you need to your bag.</p>
        <Button className="mt-6 rounded-full bg-red-600 px-6 text-white hover:bg-red-700" render={<Link href="/#featured" />}>Explore products</Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_330px]">
      <div className="grid gap-3">
        {lines.map(({ product, quantity }) => {
          const price = unitPrice(product.priceLabel);
          return (
            <Card key={product.id} className="rounded-2xl border-slate-200 py-0 shadow-none">
              <CardContent className="grid grid-cols-[88px_1fr] gap-4 p-3 sm:grid-cols-[112px_1fr] sm:p-4">
                <Link href={`/products/${product.id}`} className="relative aspect-square overflow-hidden rounded-xl bg-slate-50">
                  <Image src={product.image} alt={product.name} fill sizes="112px" className="object-contain p-2" />
                </Link>
                <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <Link href={`/products/${product.id}`} className="line-clamp-2 font-bold hover:text-red-700">{product.name}</Link>
                    <p className="mt-1 truncate text-xs text-slate-500">{product.subtitle}</p>
                    <p className="mt-2 text-sm font-extrabold">{product.priceLabel}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center gap-2 rounded-full border border-slate-200 p-1">
                      <Button aria-label={`Reduce ${product.name} quantity`} variant="ghost" size="icon-sm" onClick={() => setQuantity(product.id, quantity - 1)}><Minus /></Button>
                      <span className="min-w-5 text-center text-sm font-bold">{quantity}</span>
                      <Button aria-label={`Increase ${product.name} quantity`} variant="ghost" size="icon-sm" onClick={() => setQuantity(product.id, quantity + 1)}><Plus /></Button>
                    </div>
                    <Button aria-label={`Remove ${product.name}`} variant="ghost" size="icon" className="text-slate-500 hover:text-red-700" onClick={() => removeItem(product.id)}><Trash2 /></Button>
                  </div>
                </div>
                {price !== undefined && <p className="col-span-2 text-right text-xs text-slate-500">Line estimate: {formatRupees(price * quantity)}</p>}
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card className="rounded-2xl border-slate-200 py-0 shadow-none lg:sticky lg:top-6">
        <CardContent className="p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Order summary</h2>
          <div className="mt-4 flex justify-between gap-3 border-b border-slate-200 pb-4 text-sm"><span className="text-slate-600">Items</span><span className="font-bold">{items.reduce((sum, item) => sum + item.quantity, 0)}</span></div>
          <div className="mt-4 flex justify-between gap-3 text-sm"><span className="text-slate-600">Indicative subtotal</span><span className="font-extrabold">{pricedSubtotal ? formatRupees(pricedSubtotal) : "To be confirmed"}</span></div>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">Shipping, stock and final prices are confirmed by BDMR. Quote required for {quoteCount} {quoteCount === 1 ? "item" : "items"}.</p>
          <Button className="mt-5 h-11 w-full rounded-xl bg-red-600 font-bold text-white hover:bg-red-700" render={<Link href="/contact" />}>Request order confirmation</Button>
          <Link href="/" className="mt-4 block text-center text-sm font-semibold text-slate-600 hover:text-red-700">Continue shopping</Link>
        </CardContent>
      </Card>
    </div>
  );
}
