import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { headers } from "next/headers";
import { getShopifyProductDetailByHandle } from "@/modules/commerce/shopify/server/service";
import { getShopperCountryCode } from "@/modules/commerce/shopify/server/shopper-context";
import { ShopifyProductDetailsFeature } from "@/modules/product/ShopifyProductDetailsFeature";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getShopifyProductDetailByHandle(slug);
  if (!product) notFound();

  const title = product.seo.title || `${product.title} | BDMR Cricket`;
  const description = product.seo.description || product.description;
  const image = product.featuredImage?.url ?? product.media.find((media) => media.previewImage)?.previewImage?.url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: image ? [image] : [],
    },
  };
}

async function ProductRouteContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const requestHeaders = await headers();
  const countryCode = await getShopperCountryCode(requestHeaders);
  const product = await getShopifyProductDetailByHandle(slug, countryCode);
  if (!product) notFound();
  return <ShopifyProductDetailsFeature product={product} countryCode={countryCode} />;
}

export default function ProductRoute(props: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<div aria-label="Loading product" className="mx-auto min-h-screen max-w-6xl animate-pulse px-4 py-8 sm:px-8"><div className="aspect-square rounded-3xl bg-slate-100" /></div>}>
      <ProductRouteContent params={props.params} />
    </Suspense>
  );
}
