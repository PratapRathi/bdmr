import { notFound, redirect } from "next/navigation";
import { getAuthenticatedCustomerToken } from "@/modules/auth/server/customer-token";
import { ShopifyApiError } from "@/modules/commerce/shopify/server/client";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import type { CustomerOrderDetail } from "@/modules/commerce/shopify/shared/types";
import { decodeOrderRouteId } from "@/modules/orders/order-id";
import { OrderDetailsFeature } from "@/modules/orders/OrderDetailsFeature";
import { OrderDetailsUnavailable } from "@/modules/orders/ui/OrderDetailsUnavailable";

export const metadata = { title: "Order details | BDMR Cricket", description: "View items, payment and delivery details for your BDMR order." };

export default async function OrderDetailsRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = decodeOrderRouteId(id);
  if (!orderId) notFound();

  const token = await getAuthenticatedCustomerToken();
  if (!token) redirect("/");

  let order: CustomerOrderDetail | null = null;
  let unavailable = false;
  try {
    order = await shopifyCommerceService.getCustomerOrder(token, orderId);
  } catch (error) {
    if (error instanceof ShopifyApiError && error.status === 401) redirect("/");
    unavailable = true;
  }
  if (unavailable) return <OrderDetailsUnavailable />;
  if (!order) notFound();
  return <OrderDetailsFeature order={order} />;
}
