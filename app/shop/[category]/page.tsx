import { CategoryProductsPage, getCategoryStaticParams } from "@/modules/catalog/ui/CategoryProductsPage";

export function generateStaticParams() {
  return getCategoryStaticParams();
}

export default function CategoryRoute({ params, searchParams }: PageProps<"/shop/[category]">) {
  return <CategoryProductsPage params={params} searchParams={searchParams} />;
}
