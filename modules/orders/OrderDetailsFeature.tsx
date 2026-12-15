import type { CustomerOrderDetail } from "@/modules/commerce/shopify/shared/types";
import { OrderDetailsView } from "@/modules/orders/ui/OrderDetailsView";

export function OrderDetailsFeature({ order }: { order: CustomerOrderDetail }) {
  return <OrderDetailsView order={order} />;
}
