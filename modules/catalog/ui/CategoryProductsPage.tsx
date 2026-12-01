import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";
import { ProductCard } from "@/modules/dashboard/ui/ProductCard";
import { companyDetails, storeCategories, storeProducts } from "@/lib/site-data";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ subcategory?: string | string[] }>;
};

export async function CategoryProductsPage({ params, searchParams }: Props) {
  const [{ category: slug }, query] = await Promise.all([params, searchParams]);
  const category = storeCategories.find((item) => item.slug === slug);
  if (!category) notFound();
  const subcategory = Array.isArray(query.subcategory) ? query.subcategory[0] : query.subcategory;
  const categoryProducts = storeProducts.filter((product) => product.categorySlug === category.slug);
  const products = subcategory
    ? categoryProducts.filter((product) => product.subcategory.toLowerCase() === subcategory.toLowerCase())
    : categoryProducts;

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <StoreHeader />
      <main>
        <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"
          >
            <ArrowLeft size={16} /> Back to home
          </Link>
        </div>
        <section className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1fr_.8fr] lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[.22em] text-red-600">BDMR CRICKET GEAR</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{subcategory ?? category.name}</h1>
            <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
              Explore {subcategory ? subcategory.toLowerCase() : category.name.toLowerCase()} from BDMR Cricket
              Solutions, made in Meerut. Contact us to confirm current stock, sizes and pricing.
            </p>
          </div>
          <div className="relative hidden aspect-[2/1] overflow-hidden rounded-2xl bg-slate-100 lg:block">
            <Image src={category.image} alt="" fill className="object-contain p-4" sizes="40vw" />
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-5 pb-3 sm:px-8">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Link
              href={`/shop/${category.slug}`}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${!subcategory ? "bg-red-600 text-white" : "bg-slate-100"}`}
            >
              All {category.name}
            </Link>
            {category.subcategories.map((item) => (
              <Link
                href={`/shop/${category.slug}?subcategory=${encodeURIComponent(item)}`}
                key={item}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${subcategory === item ? "bg-red-600 text-white" : "bg-slate-100 hover:bg-slate-200"}`}
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
        <section className="mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">
                {products.length} product{products.length === 1 ? "" : "s"}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold">{subcategory ?? category.name}</h2>
            </div>
            <a
              href={`tel:${companyDetails.phoneLink}`}
              className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50"
            >
              <Phone size={14} /> Call to enquire
            </a>
          </div>
          {products.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed p-8 text-center sm:p-14">
              <h3 className="text-xl font-bold">We’re preparing this collection</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
                For {subcategory}, please contact the BDMR team to check current models, availability and pricing.
              </p>
              <a
                href={`tel:${companyDetails.phoneLink}`}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white"
              >
                <Phone size={16} /> {companyDetails.phoneDisplay}
              </a>
            </div>
          )}
        </section>
        <section className="mx-auto mb-12 max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0b1a27] p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-extrabold">Need help choosing?</h2>
              <p className="mt-1 text-sm text-white/70">Talk to BDMR about products and bulk requirements.</p>
            </div>
            <Link href="/contact" className="inline-flex items-center gap-2 font-bold text-red-300 hover:text-white">
              Contact us <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <StoreFooter />
    </div>
  );
}

export function getCategoryStaticParams() {
  return storeCategories.map(({ slug }) => ({ category: slug }));
}
