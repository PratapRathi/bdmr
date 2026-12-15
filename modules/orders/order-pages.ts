import type { Connection, CustomerOrder } from "@/modules/commerce/shopify/shared/types";

export function flattenUniqueOrderPages(pages: Array<Connection<CustomerOrder>>) {
  const seen = new Set<string>();
  return pages.flatMap((page) => page.nodes).filter((order) => {
    if (seen.has(order.id)) return false;
    seen.add(order.id);
    return true;
  });
}
