import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import type { featuredProducts } from "@/lib/site-data";

type Product = (typeof featuredProducts)[number];

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-square bg-gradient-to-b from-slate-50 to-white">
        <span className="absolute left-3 top-3 z-10 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold">{product.badge}</span>
        <button aria-label={`Add ${product.name} to wishlist`} className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full bg-white shadow"><Heart size={17} /></button>
        <Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 25vw" className="object-contain p-4" />
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="line-clamp-1 text-sm font-bold">{product.name}</h3><p className="mt-1 truncate text-xs text-slate-500">{product.subtitle}</p>
        <p className="mt-2 text-xs font-medium text-slate-500">{product.subcategory}</p>
        <p className="mt-2 text-base font-extrabold sm:text-lg">{product.priceLabel}</p>
        <Link href="/contact" className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-red-600 text-xs font-bold text-white hover:bg-red-700 sm:text-sm"><MessageCircle size={16} /> Request Details</Link>
      </div>
    </article>
  );
}
