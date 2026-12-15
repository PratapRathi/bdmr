import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, PackageCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { CustomerOrderDetail } from "@/modules/commerce/shopify/shared/types";
import { OrderStatus, orderStatusLabel } from "@/modules/orders/ui/OrderStatus";

function formatMoney(money: { amount: string; currencyCode: string } | null) {
  if (!money) return "—";
  const amount = Number(money.amount);
  if (!Number.isFinite(amount)) return `${money.amount} ${money.currencyCode}`;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: money.currencyCode }).format(amount);
  } catch {
    return `${money.amount} ${money.currencyCode}`;
  }
}

function formatDate(value: string | null) {
  if (!value) return "Unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unavailable" : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

function addressLines(order: CustomerOrderDetail) {
  const address = order.shippingAddress;
  if (!address) return [];
  const name = [address.firstName, address.lastName].filter(Boolean).join(" ");
  return [name, address.company, address.address1, address.address2, [address.city, address.zoneCode || address.province, address.zip].filter(Boolean).join(", "), address.country]
    .filter((line): line is string => Boolean(line));
}

function validTrackingUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function OrderDetailsView({ order }: { order: CustomerOrderDetail }) {
  const address = addressLines(order);
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <Link href="/account/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-700"><ArrowLeft size={16} /> Order history</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-red-700">Order details</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-black sm:text-4xl">Order {order.name || `#${order.number}`}</h1>
        <span className="text-sm text-slate-500">Placed {formatDate(order.processedAt)}</span>
      </div>
      {order.confirmationNumber && <p className="mt-2 text-sm text-slate-600">Confirmation number {order.confirmationNumber}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <OrderStatus status={order.financialStatus} kind="payment" />
        <OrderStatus status={order.fulfillmentStatus} kind="fulfillment" />
        {order.cancelledAt && <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">Cancelled {formatDate(order.cancelledAt)}</span>}
      </div>

      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-5">
          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-extrabold">Items in this order</h2>
              <div className="mt-4 grid divide-y divide-slate-100">
                {order.lineItems.map((item) => (
                  <div key={item.id} className="grid grid-cols-[64px_1fr] gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[80px_1fr_auto] sm:items-center sm:gap-4">
                    <div className="relative size-16 overflow-hidden rounded-xl bg-slate-50 sm:size-20">
                      {item.image?.url ? <Image src={item.image.url} alt={item.image.altText ?? item.name} fill unoptimized sizes="80px" className="object-contain p-1" /> : <PackageCheck className="absolute inset-0 m-auto text-slate-300" size={28} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold">{item.name}</p>
                      {item.variantTitle && item.variantTitle !== "Default Title" && <p className="mt-1 text-sm text-slate-500">{item.variantTitle}</p>}
                      {item.variantOptions && item.variantOptions.length > 0 && <p className="mt-1 text-xs text-slate-500">{item.variantOptions.map(({ name, value }) => `${name}: ${value}`).join(" · ")}</p>}
                      <p className="mt-1 text-xs text-slate-500">Qty {item.quantity}{item.sku ? ` · SKU ${item.sku}` : ""}</p>
                    </div>
                    <p className="col-span-2 font-bold sm:col-span-1 sm:text-right">{formatMoney(item.totalPrice)}</p>
                  </div>
                ))}
                {order.lineItems.length === 0 && <p className="py-6 text-sm text-slate-600">Order items are unavailable.</p>}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-extrabold">Delivery address</h2>
              {address.length > 0 ? <address className="mt-3 grid gap-1 text-sm not-italic leading-relaxed text-slate-600">{address.map((line, index) => <span key={`${index}-${line}`}>{line}</span>)}</address> : <p className="mt-3 text-sm text-slate-600">No shipping address was saved for this order.</p>}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-extrabold">Delivery updates</h2>
              {order.fulfillments.length === 0 ? <p className="mt-3 text-sm text-slate-600">Tracking details will appear here when your order ships.</p> : (
                <div className="mt-4 grid gap-4">
                  {order.fulfillments.map((fulfillment) => (
                    <div key={fulfillment.id} className="rounded-xl bg-slate-50 p-4">
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="font-bold">{orderStatusLabel(fulfillment.status)}</p>
                        <p className="text-sm text-slate-500">Updated {formatDate(fulfillment.createdAt)}</p>
                      </div>
                      {fulfillment.latestShipmentStatus && <p className="mt-1 text-sm text-slate-600">Shipment {orderStatusLabel(fulfillment.latestShipmentStatus)}</p>}
                      {fulfillment.estimatedDeliveryAt && <p className="mt-1 text-sm text-slate-600">Estimated delivery {formatDate(fulfillment.estimatedDeliveryAt)}</p>}
                      {fulfillment.trackingInformation.map((tracking, index) => {
                        const trackingUrl = validTrackingUrl(tracking.url);
                        return (
                          <div key={`${tracking.number ?? "tracking"}-${index}`} className="mt-3 text-sm">
                            {tracking.company && <span className="text-slate-600">{tracking.company} · </span>}
                            {trackingUrl ? <a href={trackingUrl} target="_blank" rel="noreferrer" className="font-semibold text-red-700 underline underline-offset-2">Track {tracking.number || "shipment"}</a> : <span className="font-semibold">{tracking.number || "Tracking in progress"}</span>}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl border-slate-200 shadow-sm lg:sticky lg:top-6">
          <CardContent className="p-5 sm:p-6">
            <h2 className="text-lg font-extrabold">Order summary</h2>
            <div className="mt-4 grid gap-3 border-b border-slate-200 pb-4 text-sm">
              <div className="flex justify-between gap-3"><span className="text-slate-600">Subtotal</span><span>{formatMoney(order.subtotal)}</span></div>
              <div className="flex justify-between gap-3"><span className="text-slate-600">Shipping</span><span>{formatMoney(order.totalShipping)}</span></div>
              <div className="flex justify-between gap-3"><span className="text-slate-600">Tax</span><span>{formatMoney(order.totalTax)}</span></div>
              {Number(order.totalRefunded.amount) > 0 && <div className="flex justify-between gap-3"><span className="text-slate-600">Refunded</span><span>{formatMoney(order.totalRefunded)}</span></div>}
            </div>
            <div className="mt-4 flex justify-between gap-3 font-extrabold"><span>Total</span><span>{formatMoney(order.totalPrice)}</span></div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
