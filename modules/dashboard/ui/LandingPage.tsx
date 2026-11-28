import { BottomNavigation } from "@/modules/dashboard/ui/BottomNavigation";
import { CategorySection } from "@/modules/dashboard/ui/CategorySection";
import { FeaturedProducts } from "@/modules/dashboard/ui/FeaturedProducts";
import { HeroBanner } from "@/modules/dashboard/ui/HeroBanner";
import { PromotionBanners } from "@/modules/dashboard/ui/PromotionBanners";
import { StoreAside } from "@/modules/dashboard/ui/StoreAside";
import { StoreHeader } from "@/component/StoreHeader";
import { StoreFooter } from "@/component/StoreFooter";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0b1721] pb-20 text-slate-950 md:pb-0">
      <StoreHeader />
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-0 py-0 lg:px-6 lg:py-5">
        <main className="min-w-0 overflow-hidden bg-white shadow-2xl lg:rounded-xl">
          <HeroBanner />
          <CategorySection />
          <FeaturedProducts />
          <PromotionBanners />
          <div className="grid grid-cols-2 gap-px border-t bg-slate-200 px-4 py-4 text-center text-[10px] font-medium text-slate-700 sm:grid-cols-4 sm:px-8 sm:text-xs">
            <p className="py-2">◇ &nbsp; Premium Craftsmanship</p><p className="py-2">♧ &nbsp; Made in India</p><p className="py-2">♙ &nbsp; Player Approved</p><p className="py-2">↻ &nbsp; Easy Returns</p>
          </div>
        </main>
        <StoreAside />
      </div>
      <StoreFooter />
      <BottomNavigation />
    </div>
  );
}
