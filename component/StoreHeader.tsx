import Link from "next/link";
import { ChevronDown, Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import { storeCategories } from "@/lib/site-data";
import { BrandLogo } from "@/component/BrandLogo";

export function StoreHeader() {
  return (
    <header className="relative z-40 border-b border-white/10 bg-[#07121d] text-white">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8 lg:h-[76px] lg:gap-5 lg:px-10">
        <details className="group/shop-mobile relative lg:hidden"><summary aria-label="Open shop menu" className="inline-flex size-10 cursor-pointer list-none items-center justify-center rounded-full hover:bg-white/10 [&::-webkit-details-marker]:hidden"><Menu /></summary><div className="absolute left-0 top-12 z-50 max-h-[75vh] w-[min(92vw,390px)] overflow-auto rounded-xl border border-white/10 bg-[#0c1b27] p-4 shadow-2xl"><div className="mb-3 grid grid-cols-2 gap-3 border-b border-white/10 pb-4 text-sm font-semibold"><Link href="/about">About Us</Link><Link href="/contact">Contact Us</Link></div>{storeCategories.map((category) => <section className="border-b border-white/10 py-3 last:border-0" key={category.slug}><Link href={`/shop/${category.slug}`} className="font-bold">{category.name}</Link><div className="mt-2 grid grid-cols-2 gap-2">{category.subcategories.map((sub) => <Link key={sub} href={`/shop/${category.slug}?subcategory=${encodeURIComponent(sub)}`} className="text-xs text-white/70">{sub}</Link>)}</div></section>)}</div></details>
        <BrandLogo className="shrink-0" />
        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          <details id="shop-menu" className="group/shop relative">
            <summary className="flex cursor-pointer list-none items-center gap-1 py-5 text-xs font-semibold hover:text-red-400 [&::-webkit-details-marker]:hidden">Shop <ChevronDown size={14} className="transition group-open/shop:rotate-180" /></summary>
            <div className="absolute left-1/2 top-full z-50 hidden w-[min(900px,85vw)] -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl group-hover/shop:block group-focus-within/shop:block group-open/shop:block">
              <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                {storeCategories.map((category) => <section key={category.slug}>
                  <Link href={`/shop/${category.slug}`} className="text-sm font-bold hover:text-red-600">{category.name}</Link>
                  <ul className="mt-2 space-y-1.5">{category.subcategories.map((sub) => <li key={sub}><Link href={`/shop/${category.slug}?subcategory=${encodeURIComponent(sub)}`} className="text-xs text-slate-600 hover:text-red-600">{sub}</Link></li>)}</ul>
                </section>)}
              </div>
            </div>
          </details>
          <Link href="/about" className="text-xs font-semibold hover:text-red-400">About Us</Link>
          <Link href="/contact" className="text-xs font-semibold hover:text-red-400">Contact Us</Link>
        </nav>
        <label className="hidden h-10 min-w-40 max-w-64 flex-1 items-center gap-2 rounded-full bg-[#172633] px-4 text-white/50 md:flex lg:max-w-60"><Search size={15} /><input aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-white/50" placeholder="Search for bats, kits, gear..." /></label>
        <div className="flex items-center gap-1 sm:gap-3"><button aria-label="Search" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-white/10 md:hidden"><Search /></button><button aria-label="Account" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-white/10"><UserRound size={20} /></button><button aria-label="Shopping cart" className="relative inline-flex size-10 items-center justify-center rounded-full hover:bg-white/10"><ShoppingCart size={20} /><span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-red-600 text-[9px] font-bold">0</span></button></div>
      </div>
    </header>
  );
}
