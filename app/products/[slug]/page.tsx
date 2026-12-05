import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { storeProducts } from "@/lib/site-data";
import { ProductDetailsFeature } from "@/modules/product/ProductDetailsFeature";

export function generateStaticParams() {
  return storeProducts.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = storeProducts.find((item) => item.id === slug);
  if (!product) return { title: "Product not found | BDMR Cricket" };

  return {
    title: `${product.name} | BDMR Cricket`,
    description: product.description,
    openGraph: { title: product.name, description: product.description, type: "website", images: [product.image] },
  };
}

export default async function ProductRoute({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = storeProducts.find((item) => item.id === slug);
  if (!product) notFound();
  return <ProductDetailsFeature product={product} />;
}
