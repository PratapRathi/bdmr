import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MAIN_MENU } from "@/modules/commerce/shopify";

interface CategoryTileProps {
  title: string;
  url: string;
  resource: {
    image: {url: string;} | null;
  };
  items: {
    title: string;
    url: string;
  }[];
}

function CategoryTile({ category }: { category: CategoryTileProps }) {
  return (
    <Link
      href={`/shop/${category.url.split("/").at(-1)}`}
      className="group block min-h-44 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md sm:min-h-48 sm:p-4"
    >
      <span className="relative mx-auto mb-2 block aspect-square w-full max-w-24 overflow-hidden sm:max-w-28">
        <Image
          src={category.resource.image?.url || ""}
          unoptimized
          alt=""
          fill
          sizes="(max-width: 640px) 35vw, 130px"
          className="object-contain transition group-hover:scale-105"
        />
      </span>
      <span className="block wrap-break-word px-1 text-xs font-bold leading-tight sm:text-sm">{category.title}</span>
      <span className="mt-1 hidden text-[10px] leading-tight text-slate-500 sm:block">
        {category.items.length} collections
      </span>
    </Link>
  );
}

export async function CategorySection({mainMenu}: {mainMenu: MAIN_MENU}) {
  return (
    <section id="categories" className="bg-white px-4 py-6 sm:px-8 sm:py-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="mb-1 text-[9px] font-semibold tracking-[0.22em] text-slate-500">EXPLORE OUR RANGE</p>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Shop by Category</h2>
        </div>
        <Dialog>
          <DialogTrigger
            render={
              <Button
                variant="ghost"
                className="h-auto shrink-0 gap-1 px-2 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 sm:gap-2 sm:px-3 sm:text-base"
              />
            }
          >
            View All <ArrowRight size={18} />
          </DialogTrigger>
          <DialogContent className="max-h-[88vh] w-[min(92vw,64rem)] max-w-4xl gap-5 overflow-y-auto p-5 sm:max-w-4xl sm:p-8">
            <DialogHeader className="pr-8">
              <DialogTitle className="text-2xl font-black sm:text-3xl">Explore BDMR cricket gear</DialogTitle>
              <DialogDescription>Choose a category to explore its full collection.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {mainMenu?.items.map((category) => (
                <CategoryTile category={category} key={category.title} />
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Carousel
        aria-label="Shop by category"
        className="relative"
        opts={{ align: "start", containScroll: "trimSnaps" }}
      >
        <CarouselContent className="ml-0">
          {mainMenu?.items.map((category) => (
            <CarouselItem
              className="basis-[46%] pl-2 sm:basis-[31%] md:basis-[28%] lg:basis-[23%] 2xl:basis-[22%]"
              key={category.title}
            >
              <CategoryTile category={category} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious
          aria-label="Previous categories"
          size="icon-lg"
          className="inset-y-auto left-1 top-1/2 z-20 -translate-y-1/2 border-slate-300 bg-white text-slate-950 opacity-100 shadow-lg hover:bg-red-50 disabled:opacity-100 disabled:text-slate-400"
          variant="outline"
        />
        <CarouselNext
          aria-label="Next categories"
          size="icon-lg"
          className="inset-y-auto right-1 top-1/2 z-20 -translate-y-1/2 border-slate-300 bg-white text-slate-950 opacity-100 shadow-lg hover:bg-red-50 disabled:opacity-100 disabled:text-slate-400"
          variant="outline"
        />
      </Carousel>
    </section>
  );
}
