import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import type { featuredProducts } from "@/lib/site-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Product = (typeof featuredProducts)[number];

export function ProductCard({ product }: { product: Product }) {
  return (
    <article>
      <Card size="sm" className="gap-0 rounded-2xl bg-white py-0 shadow-sm">
        <div className="relative aspect-square bg-gradient-to-b from-slate-50 to-white">
          <span className="absolute left-3 top-3 z-10 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold">{product.badge}</span>
          <Button aria-label={"Add " + product.name + " to wishlist"} className="absolute right-3 top-3 z-10 rounded-full bg-white shadow" size="icon" variant="ghost">
            <Heart size={17} />
          </Button>
          <Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 25vw" className="object-contain p-4" />
        </div>
        <CardContent className="grid gap-2 p-3 sm:p-4">
          <div>
            <h3 className="line-clamp-1 text-sm font-bold">{product.name}</h3>
            <p className="mt-1 truncate text-xs text-slate-500">{product.subtitle}</p>
            <p className="mt-2 text-xs font-medium text-slate-500">{product.subcategory}</p>
          </div>
          <p className="text-base font-extrabold sm:text-lg">{product.priceLabel}</p>
          <Button className="h-10 w-full rounded-lg bg-red-600 text-xs font-bold text-white hover:bg-red-700 sm:text-sm" render={<Link href={"/products/" + product.id} />}>
            View Product <ArrowRight size={16} />
          </Button>
        </CardContent>
      </Card>
    </article>
  );
}
