"use client";

import type { StoreProduct } from "@/lib/site-data";
import { ProductPurchasePanel } from "@/modules/product/ui/ProductPurchasePanel";
import { useProductPurchase } from "@/modules/product/hooks/use-product-purchase";

export function ProductPurchaseFeature({ product }: { product: StoreProduct }) {
  const purchase = useProductPurchase(product);
  return <ProductPurchasePanel {...purchase} purchaseNote={product.purchaseNote} />;
}
