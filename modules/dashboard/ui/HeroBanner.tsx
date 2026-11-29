import { BenefitBar } from "@/modules/dashboard/ui/BenefitBar";
import { CampaignCarousel } from "@/modules/dashboard/ui/CampaignCarousel";

export function HeroBanner() {
  return (
    <section id="home" className="relative isolate min-h-[590px] overflow-hidden bg-[#07121d] text-white sm:min-h-[650px] lg:min-h-[650px]">
      <CampaignCarousel />
      <BenefitBar />
    </section>
  );
}
