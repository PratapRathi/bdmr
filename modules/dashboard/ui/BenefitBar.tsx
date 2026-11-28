import { LockKeyhole, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { storeBenefits } from "@/lib/site-data";

const iconMap = { shield: ShieldCheck, truck: Truck, lock: LockKeyhole, return: RefreshCw };

export function BenefitBar() {
  return (
    <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10 bg-[#07121d]/70 backdrop-blur-sm">
      <div className="mx-auto grid max-w-[1440px] grid-cols-4 gap-1 px-3 py-3 sm:gap-4 sm:px-8 sm:py-4 lg:px-12">
        {storeBenefits.map((benefit) => {
          const Icon = iconMap[benefit.icon as keyof typeof iconMap];
          return <div className="flex items-center justify-center gap-2 text-[9px] leading-tight text-white sm:gap-3 sm:text-xs" key={benefit.title}><span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/70 sm:size-11"><Icon size={18} strokeWidth={1.7} /></span><span className="hidden max-w-20 sm:block lg:max-w-none">{benefit.title}</span></div>;
        })}
      </div>
    </div>
  );
}
