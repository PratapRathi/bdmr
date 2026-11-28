import { ChevronDown } from "lucide-react";
import { featuredProducts, productFilters } from "@/lib/site-data";
import { ProductCard } from "@/modules/dashboard/ui/ProductCard";

export function FeaturedProducts() {
  return (
    <section className="bg-white px-4 pb-7 sm:px-8 sm:pb-10">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-1 text-[9px] font-semibold tracking-[0.22em] text-slate-500">FEATURED PRODUCTS</p><h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Best of BDMR</h2></div>
        <div className="flex items-center gap-1 overflow-x-auto pb-1">{productFilters.map((filter, index) => <button key={filter} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${index === 0 ? "bg-red-600 text-white" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}>{filter}</button>)}<button aria-label="More filters" className="hidden rounded-full bg-slate-100 p-2 sm:block"><ChevronDown size={14} /></button></div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">{featuredProducts.map((product) => <ProductCard product={product} key={product.id} />)}</div>
    </section>
  );
}
