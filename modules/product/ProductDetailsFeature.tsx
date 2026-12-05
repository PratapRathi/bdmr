import type { StoreProduct } from "@/lib/site-data";
import { ProductDetailsPage } from "@/modules/product/ui/ProductDetailsPage";
import { ProductPurchaseFeature } from "@/modules/product/ProductPurchaseFeature";

export function ProductDetailsFeature({ product }: { product: StoreProduct }) {
  return <ProductDetailsPage product={product} purchasePanel={<ProductPurchaseFeature product={product} />} />;
}
