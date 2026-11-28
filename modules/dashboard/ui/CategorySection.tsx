import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { storeCategories } from "@/lib/site-data";

export function CategorySection() {
  return (
    <section id="categories" className="bg-white px-4 py-6 sm:px-8 sm:py-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div><p className="mb-1 text-[9px] font-semibold tracking-[0.22em] text-slate-500">EXPLORE OUR RANGE</p><h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Shop by Category</h2></div>
        <a className="flex shrink-0 items-center gap-1 text-sm font-semibold text-red-600 sm:gap-2 sm:text-base" href="#categories">View All <ArrowRight size={18} /></a>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
        {storeCategories.map((category) => <Link href={`/shop/${category.slug}`} key={category.slug} className="group rounded-xl border border-slate-200 bg-slate-50 p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-4">
          <span className="relative mx-auto mb-2 block aspect-square w-full max-w-24 overflow-hidden sm:max-w-28"><Image src={category.image} alt="" fill sizes="(max-width: 640px) 35vw, 130px" className="object-contain transition group-hover:scale-105" /></span>
          <span className="block text-xs font-bold leading-tight sm:text-sm">{category.name}</span>
          <span className="mt-1 hidden text-[10px] leading-tight text-slate-500 sm:block">{category.subcategories.length} collections</span>
        </Link>)}
      </div>
    </section>
  );
}
