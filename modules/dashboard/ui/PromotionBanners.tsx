import { ArrowRight, BadgePercent } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PromotionBanners() {
  return (
    <section className="grid grid-cols-1 gap-3 bg-white px-4 pb-7 sm:px-8 sm:pb-10">
      <article className="relative isolate flex min-h-44 items-center overflow-hidden rounded-2xl bg-[#101820] p-5 text-white sm:p-7">
        <div className="absolute -right-8 top-1/2 -z-10 h-52 w-36 -translate-y-1/2 rotate-[25deg] rounded-[45%_45%_12px_12px] bg-gradient-to-r from-[#a87942] via-[#f1d5a0] to-[#b47b42] shadow-xl" />
        <div><h2 className="text-2xl font-black italic leading-none sm:text-3xl">Custom Bats<br />by BDMR</h2><p className="mt-2 max-w-48 text-xs leading-snug text-white/85">Get your bat as per your playing style & preference.</p><Button variant="outline" className="mt-3 h-9 rounded-full border-white text-xs font-bold text-white hover:bg-white hover:text-slate-900">Enquire Now <ArrowRight size={14} /></Button></div>
      </article>
      <article className="relative isolate flex min-h-44 items-center overflow-hidden rounded-2xl bg-gradient-to-r from-red-800 to-red-600 p-5 text-white sm:p-7">
        <BadgePercent className="absolute -right-3 -top-2 -z-10 size-40 rotate-12 text-white/15" strokeWidth={1} />
        <div><p className="text-[10px] font-bold tracking-[0.2em]">LIMITED TIME</p><h2 className="mt-1 text-3xl font-black leading-none sm:text-4xl">UP TO <span className="text-amber-300">40% OFF</span></h2><p className="mt-2 text-sm">On selected cricket gear</p><Button className="mt-3 h-9 rounded-full bg-white px-4 text-xs font-bold text-red-700 hover:bg-slate-100">Shop the sale <ArrowRight size={14} /></Button></div>
      </article>
    </section>
  );
}
