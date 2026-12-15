import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import type { CommerceCollectionProduct } from "@/modules/commerce/shopify";

export function ShopifyProductCard({ product, featured = false }: { product: CommerceCollectionProduct; featured?: boolean }) {
  const visibleTags = product.tags.slice(0, 2);
  const hiddenTagCount = Math.max(0, product.tags.length - visibleTags.length);
  const price = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: product.priceRange.maxVariantPrice.currencyCode,
  }).format(Number(product.priceRange.maxVariantPrice.amount));

  return (
    <Link
      href={`/products/${product.handle}`}
      aria-label={`View ${product.title}`}
      className="group block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
    >
      <Card size="sm" className="h-full gap-0 overflow-hidden rounded-2xl bg-white py-0 shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md">
        <div className={`relative ${featured ? "aspect-[5/4]" : "aspect-square"} bg-gradient-to-b from-slate-50 to-white`}>
          {featured && (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold text-amber-950">
              Featured
            </span>
          )}
          {product.featuredImage ? (
            <Image
              src={product.featuredImage.url}
              alt={product.featuredImage.altText || product.title}
              fill
              unoptimized
              sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 25vw"
              className="object-contain p-4"
            />
          ) : (
            <div className="grid size-full place-items-center text-sm text-slate-400">No image available</div>
          )}
        </div>
        <CardContent className="grid gap-2 p-3 sm:p-4">
          <h3 className="line-clamp-2 min-h-10 text-sm font-bold group-hover:text-red-700">{product.title}</h3>
          {product.tags.length > 0 && (
            <ul aria-label="Product tags" className="flex min-h-6 flex-wrap gap-1.5">
              {visibleTags.map((tag) => (
                <li key={tag} className="max-w-full truncate rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">
                  {tag}
                </li>
              ))}
              {hiddenTagCount > 0 && (
                <li className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                  +{hiddenTagCount}
                </li>
              )}
            </ul>
          )}
          <p className="text-base font-extrabold sm:text-lg">{price}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
