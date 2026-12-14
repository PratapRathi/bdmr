"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { commerceApi } from "@/modules/commerce/shopify";
import type { CommerceCollectionProduct, PageInfo } from "@/modules/commerce/shopify";
import { ShopifyProductCard } from "@/modules/catalog/ui/ShopifyProductCard";

export function CollectionProductGrid({
  handle,
  countryCode,
  initialProducts,
  initialPageInfo,
}: {
  handle: string;
  countryCode: string;
  initialProducts: CommerceCollectionProduct[];
  initialPageInfo: PageInfo;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [pageInfo, setPageInfo] = useState(initialPageInfo);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    if (isLoading || !pageInfo.hasNextPage || !pageInfo.endCursor) return;
    setIsLoading(true);
    setError(null);
    try {
      const nextPage = await commerceApi.getCollection(handle, 100, pageInfo.endCursor, countryCode);
      if (!nextPage) throw new Error("Collection is no longer available.");
      setProducts((current) => [...current, ...nextPage.products]);
      setPageInfo(nextPage.productsPageInfo);
    } catch {
      setError("Products could not be loaded. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {products.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {products.map((product) => <ShopifyProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center sm:p-14">
          <h3 className="text-xl font-bold">We’re preparing this collection</h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
            There are no products in this collection yet. Please check back soon.
          </p>
        </div>
      )}
      {pageInfo.hasNextPage && (
        <div className="mt-8 grid justify-items-center gap-3">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <Button onClick={loadMore} disabled={isLoading} variant="outline" className="min-w-40 rounded-full">
            {isLoading && <LoaderCircle className="animate-spin" size={16} />}
            {isLoading ? "Loading products…" : error ? "Try again" : "Load more"}
          </Button>
        </div>
      )}
    </>
  );
}
