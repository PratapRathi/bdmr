import type { CommerceCollectionProduct } from "@/modules/commerce/shopify";
import { ShopifyProductCard } from "@/modules/catalog/ui/ShopifyProductCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export function FeaturedProducts({ products }: { products: CommerceCollectionProduct[] }) {
  if (products.length === 0) return null;

  return (
    <section id="featured" className="bg-white px-4 pb-7 sm:px-8 sm:pb-10">
      <div className="mb-4">
        <p className="mb-1 text-[9px] font-semibold tracking-[0.22em] text-slate-500">FEATURED PRODUCTS</p>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Best of BDMR</h2>
      </div>
      <Carousel aria-label="Featured BDMR products" className="relative" opts={{ align: "start", containScroll: "trimSnaps" }}>
        <CarouselContent className="ml-0 py-2">
          {products.map((product) => (
            <CarouselItem className="basis-[46%] pl-2 sm:basis-[31%] md:basis-[28%] lg:basis-[23%] 2xl:basis-[22%]" key={product.id}>
              <ShopifyProductCard product={product} featured />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious aria-label="Previous featured products" size="icon-lg" className="inset-y-auto left-1 top-1/2 z-20 -translate-y-1/2 border-slate-300 bg-white text-slate-950 opacity-100 shadow-lg hover:bg-red-50 disabled:opacity-100 disabled:text-slate-400" variant="outline" />
        <CarouselNext aria-label="Next featured products" size="icon-lg" className="inset-y-auto right-1 top-1/2 z-20 -translate-y-1/2 border-slate-300 bg-white text-slate-950 opacity-100 shadow-lg hover:bg-red-50 disabled:opacity-100 disabled:text-slate-400" variant="outline" />
      </Carousel>
    </section>
  );
}
