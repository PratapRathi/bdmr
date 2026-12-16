import { headers } from "next/headers";
import { getMainMenu } from "@/modules/commerce/shopify/server/client";
import { shopifyCommerceService } from "@/modules/commerce/shopify/server/service";
import { getShopperCountryCode } from "@/modules/commerce/shopify/server/shopper-context";
import { CategorySection } from "@/modules/dashboard/ui/CategorySection";
import { FeaturedProducts } from "@/modules/dashboard/ui/FeaturedProducts";
import { HeroBanner } from "@/modules/dashboard/ui/HeroBanner";
import { RatingReviewsSection } from "@/modules/dashboard/ui/RatingReviewsSection";
import { StoreAside } from "@/modules/dashboard/ui/StoreAside";

export async function LandingPage() {
  const requestHeaders = await headers();
  const countryCode = await getShopperCountryCode(requestHeaders);
  const [mainMenu, featuredCollection] = await Promise.all([
    getMainMenu(),
    shopifyCommerceService.getCollection("featured", 12, undefined, countryCode),
  ]);

  return (
      <div className="mx-auto flex max-w-360 flex-col gap-5 px-0 py-0 lg:px-6 lg:py-5">
        <main className="min-w-0 overflow-hidden bg-white shadow-2xl lg:rounded-xl">
          <HeroBanner />
          {mainMenu && <CategorySection mainMenu={mainMenu} />}
          <FeaturedProducts products={featuredCollection?.products ?? []} />
          <RatingReviewsSection />
          <div className="grid grid-cols-2 gap-px border-t bg-slate-200 px-4 py-4 text-center text-[10px] font-medium text-slate-700 sm:grid-cols-4 sm:px-8 sm:text-xs">
            <p className="py-2">◇ &nbsp; Premium Craftsmanship</p>
            <p className="py-2">♧ &nbsp; Made in India</p>
            <p className="py-2">♙ &nbsp; Player Approved</p>
            <p className="py-2">↻ &nbsp; Easy Returns</p>
          </div>
        </main>
        <StoreAside />
      </div>
  );
}
