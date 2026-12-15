import { redirect } from "next/navigation";
import { getAuthenticatedCustomerContext } from "@/modules/auth/server/customer-token";
import { ShopifyApiError } from "@/modules/commerce/shopify/server/client";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import type { Connection, CustomerOrder } from "@/modules/commerce/shopify/shared/types";
import { OrderHistoryFeature } from "@/modules/orders/OrderHistoryFeature";

export const metadata = { title: "Order history | BDMR Cricket", description: "Review your BDMR order history and delivery progress." };

export default async function OrderHistoryRoute() {
  const customer = await getAuthenticatedCustomerContext();
  if (!customer) redirect("/");

  let initialPage: Connection<CustomerOrder> | null = null;
  let initialError = false;
  try {
    initialPage = await shopifyCommerceService.getCustomerOrders(customer.token, 20);
  } catch (error) {
    if (error instanceof ShopifyApiError && error.status === 401) redirect("/");
    initialError = true;
  }
  return <OrderHistoryFeature customerId={customer.userId} initialPage={initialPage} initialError={initialError} />;
}
