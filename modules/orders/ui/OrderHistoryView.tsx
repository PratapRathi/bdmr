import Link from "next/link";
import { ArrowLeft, ArrowRight, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CustomerOrder } from "@/modules/commerce/shopify/shared/types";
import { encodeOrderRouteId } from "@/modules/orders/order-id";
import { OrderStatus, orderStatusLabel } from "@/modules/orders/ui/OrderStatus";

type OrderHistoryViewProps = {
  orders: CustomerOrder[];
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMoreError: string | null;
  onLoadMore: () => void;
};

function formatMoney(money: { amount: string; currencyCode: string }) {
  const amount = Number(money.amount);
  if (!Number.isFinite(amount)) return `${money.amount} ${money.currencyCode}`;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: money.currencyCode }).format(amount);
  } catch {
    return `${money.amount} ${money.currencyCode}`;
  }
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function OrderHistoryView({ orders, isLoadingMore, hasMore, loadMoreError, onLoadMore }: OrderHistoryViewProps) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <Link href="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-700"><ArrowLeft size={16} /> Profile</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-red-700">Your BDMR account</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">Order history</h1>
      <p className="mt-2 mb-7 text-sm leading-relaxed text-slate-600">Review your previous orders, payment status and delivery progress.</p>

      {orders.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-slate-300 shadow-none">
          <CardContent className="grid justify-items-center px-5 py-14 text-center">
            <PackageCheck className="text-red-600" size={38} />
            <h2 className="mt-4 text-xl font-extrabold">No orders yet</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">When you place an order, it will appear here with its items and delivery details.</p>
            <Button nativeButton={false} className="mt-6 rounded-full bg-red-600 px-6 text-white hover:bg-red-700" render={<Link href="/shop/cricket-bats" />}>Explore cricket gear</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="rounded-2xl border-slate-200 shadow-sm">
              <CardContent className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="text-lg font-extrabold">Order {order.name || `#${order.number}`}</h2>
                    <span className="text-sm text-slate-500">{formatDate(order.processedAt)}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <OrderStatus status={order.financialStatus} kind="payment" />
                    <OrderStatus status={order.fulfillmentStatus} kind="fulfillment" />
                  </div>
                  <p className="mt-3 text-sm text-slate-600">Payment {orderStatusLabel(order.financialStatus).toLowerCase()} · Delivery {orderStatusLabel(order.fulfillmentStatus).toLowerCase()}</p>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:justify-end sm:border-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-slate-500">Order total</p>
                    <p className="mt-0.5 font-extrabold">{formatMoney(order.totalPrice)}</p>
                  </div>
                  <Button nativeButton={false} variant="outline" className="rounded-xl" render={<Link href={`/account/orders/${encodeOrderRouteId(order.id)}`} />}>View details <ArrowRight /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {loadMoreError && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{loadMoreError}</p>}
      {hasMore && (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" disabled={isLoadingMore} onClick={onLoadMore} className="min-w-40 rounded-xl">
            {isLoadingMore ? "Loading orders…" : loadMoreError ? "Try again" : "Load more orders"}
          </Button>
        </div>
      )}
    </main>
  );
}
