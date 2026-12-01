import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";
import { Card, CardContent } from "@/components/ui/card";
import { storeCategories, storeProducts, type StoreProduct } from "@/lib/site-data";
import { ProductCard } from "@/modules/dashboard/ui/ProductCard";
import { ProductPurchasePanel } from "@/modules/product/ui/ProductPurchasePanel";

export function ProductDetailsPage({ product }: { product: StoreProduct }) {
  const category = storeCategories.find((item) => item.slug === product.categorySlug);
  const relatedProducts = storeProducts
    .filter((item) => item.categorySlug === product.categorySlug && item.id !== product.id)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <StoreHeader />
      <main>
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-8 sm:pt-8">
          <Link href={category ? `/shop/${category.slug}` : "/"} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-700">
            <ArrowLeft size={16} /> {category?.name ?? "Shop"}
          </Link>
        </div>
        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-5 sm:px-8 sm:py-9 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-gradient-to-b from-slate-50 to-white ring-1 ring-slate-200">
            <Image src={product.image} alt={product.name} fill priority sizes="(max-width: 1024px) 100vw, 54vw" className="object-contain p-7 sm:p-12" />
            <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white">{product.badge}</span>
          </div>
          <div className="flex flex-col justify-center py-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-red-700">
              {category && <Link href={`/shop/${category.slug}`} className="hover:underline">{category.name}</Link>}
              <span aria-hidden="true">/</span>
              <span className="text-slate-500">{product.subcategory}</span>
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">{product.name}</h1>
            <p className="mt-3 text-base text-slate-600 sm:text-lg">{product.subtitle}</p>
            <p className="mt-7 text-2xl font-black sm:text-3xl">{product.priceLabel}</p>
            <p className="mt-1 text-sm text-slate-500">Price and stock details are confirmed before an order is placed.</p>
            <div className="mt-7"><ProductPurchasePanel product={product} /></div>
            <div className="mt-7 grid grid-cols-3 gap-2 border-t border-slate-200 pt-5 text-center text-[11px] font-semibold text-slate-600 sm:text-xs">
              <div className="grid justify-items-center gap-2"><ShieldCheck className="text-red-600" size={21} /> BDMR gear</div>
              <div className="grid justify-items-center gap-2"><Truck className="text-red-600" size={21} /> Pan India delivery</div>
              <div className="grid justify-items-center gap-2"><CheckCircle2 className="text-red-600" size={21} /> Order support</div>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-12 sm:px-8 lg:grid-cols-[1fr_300px]">
          <Card className="rounded-2xl border-slate-200 shadow-none">
            <CardContent className="p-5 sm:p-7">
              <h2 className="text-xl font-extrabold">About this product</h2>
              <p className="mt-3 leading-7 text-slate-600">{product.description}</p>
              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <h3 className="font-bold">Product details</h3>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt className="text-slate-500">Category</dt><dd className="mt-0.5 font-semibold">{category?.name ?? "Cricket gear"}</dd></div>
                  <div><dt className="text-slate-500">Collection</dt><dd className="mt-0.5 font-semibold">{product.subcategory}</dd></div>
                  <div><dt className="text-slate-500">Brand</dt><dd className="mt-0.5 font-semibold">BDMR</dd></div>
                  <div><dt className="text-slate-500">Availability</dt><dd className="mt-0.5 font-semibold">Confirm with BDMR</dd></div>
                </dl>
              </div>
            </CardContent>
          </Card>
          <aside className="h-fit rounded-2xl bg-[#0b1a27] p-5 text-white sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-red-300">Need a hand?</p>
            <h2 className="mt-2 text-xl font-extrabold">Choosing the right gear?</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">Our team can help confirm sizing, stock and bulk requirements for this product.</p>
            <Link href="/contact" className="mt-5 inline-flex items-center gap-2 font-bold text-red-300 hover:text-white">Contact BDMR <ArrowRight size={16} /></Link>
          </aside>
        </section>
        {relatedProducts.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-8">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-red-700">Keep exploring</p><h2 className="mt-1 text-2xl font-black">Related products</h2></div>
              {category && <Link href={`/shop/${category.slug}`} className="text-sm font-bold text-red-700 hover:underline">View category</Link>}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">{relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}</div>
          </section>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
