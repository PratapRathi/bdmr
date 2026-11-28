import { Suspense } from "react";
import { CategoryProductsPage, getCategoryStaticParams } from "@/modules/catalog/ui/CategoryProductsPage";

export function generateStaticParams() {
  return getCategoryStaticParams();
}

export default function CategoryRoute({ params, searchParams }: PageProps<"/shop/[category]">) {
  return <Suspense fallback={<div className="min-h-screen bg-white" />}><CategoryProductsPage params={params} searchParams={searchParams} /></Suspense>;
}
