import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { storeCategories } from "@/lib/site-data";
import { getMainMenu } from "@/modules/commerce/shopify/server/client";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import { getShopperCountryCode } from "@/modules/commerce/shopify/server/shopper-context";
import { CollectionProductGrid } from "@/modules/catalog/ui/CollectionProductGrid";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ subcategory?: string | string[] }>;
};

export async function CategoryProductsPage({ params, searchParams }: Props) {
  const requestHeaders = await headers();
  const [countryCode, { category: slug }, query, mainMenu] = await Promise.all([
    getShopperCountryCode(requestHeaders), params, searchParams, getMainMenu(),
  ]);
  const category = mainMenu?.items.find((item) => item.url === slug);
  if (!category) notFound();

  const subcategoryHandle = Array.isArray(query.subcategory) ? query.subcategory[0] : query.subcategory;
  const subcategory = subcategoryHandle
    ? category.items.find((item) => item.url === subcategoryHandle)
    : undefined;
  if (subcategoryHandle && !subcategory) notFound();

  const collectionHandle = subcategory?.url ?? category.url;
  const collection = await shopifyCommerceService.getCollection(collectionHandle, 100, undefined, countryCode);
  if (!collection) notFound();

  const title = subcategory?.title ?? category.title;

  return (
    <main>
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1fr_.8fr] lg:items-center">
        <div>
          <p className="text-xs font-bold tracking-[.22em] text-red-600">BDMR CRICKET GEAR</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
            Explore {title.toLowerCase()} from BDMR Cricket Solutions, made in Meerut. Contact us to confirm current stock, sizes and pricing.
          </p>
        </div>
        <div className="relative hidden aspect-2/1 overflow-hidden rounded-2xl bg-slate-100 lg:block">
          {category.resource.image?.url && (
            <Image src={category.resource.image.url} alt="" fill className="object-contain p-4" sizes="40vw" />
          )}
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-5 pb-3 sm:px-8">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Link
            href={`/shop/${category.url}`}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${!subcategory ? "bg-red-600 text-white" : "bg-slate-100"}`}
          >
            All {category.title}
          </Link>
          {category.items.map((item) => (
            <Link
              href={`/shop/${category.url}?subcategory=${encodeURIComponent(item.url)}`}
              key={item.title}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${subcategory?.url === item.url ? "bg-red-600 text-white" : "bg-slate-100 hover:bg-slate-200"}`}
            >
              {item.title}
            </Link>
          ))}
        </div>
      </div>
      <section className="mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
        <div className="mb-5">
          <h2 className="mt-1 text-2xl font-extrabold">{title}</h2>
        </div>
        <CollectionProductGrid
          handle={collectionHandle}
          countryCode={countryCode}
          initialProducts={collection.products}
          initialPageInfo={collection.productsPageInfo}
        />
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
  );
}

export function getCategoryStaticParams() {
  return storeCategories.map(({ slug }) => ({ category: slug }));
}
