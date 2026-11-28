import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BenefitBar } from "@/modules/dashboard/ui/BenefitBar";

export function HeroBanner() {
  return (
    <section id="home" className="relative isolate min-h-[590px] overflow-hidden bg-[#07121d] text-white sm:min-h-[650px] lg:min-h-[650px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,#657d8a_0%,#243c4b_28%,#101b23_63%,#07121d_100%)]" />
      <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(180deg,transparent_0%,#07121d_95%),repeating-linear-gradient(90deg,transparent_0_49px,#ffffff_50px_51px)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-emerald-950/70 to-transparent" />
      <div className="relative mx-auto flex min-h-[510px] max-w-[1440px] items-start px-5 pb-24 pt-12 sm:min-h-[570px] sm:px-10 sm:pt-16 lg:min-h-[570px] lg:px-[7%] lg:pt-16">
        <div className="relative z-10 max-w-[470px]">
          <p className="mb-3 text-[10px] font-semibold tracking-[0.32em] text-white sm:text-xs">BDMR CRICKET GEAR</p>
          <h1 className="text-[clamp(2.8rem,7vw,5.3rem)] font-black italic leading-[0.91] tracking-[-0.065em]">Professional<br /><span className="text-red-600">Cricket Gear</span><br />for Every Player</h1>
          <p className="mt-4 max-w-[335px] text-sm leading-snug text-white/90 sm:text-base">High-performance bats, kits and accessories trusted by cricketers across India.</p>
          <Button className="mt-5 h-11 rounded-full bg-red-600 px-7 text-sm font-bold text-white hover:bg-red-700">Shop Now <ArrowRight size={17} /></Button>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-14 h-[390px] w-[330px] sm:right-[3%] sm:top-8 sm:h-[510px] sm:w-[430px] lg:right-[9%] lg:top-0 lg:h-[580px] lg:w-[470px]">
          <div className="absolute right-5 top-0 h-[330px] w-[78px] rotate-[18deg] rounded-[45%_45%_9px_9px] bg-gradient-to-r from-[#a87942] via-[#f1d5a0] to-[#b47b42] shadow-[18px_22px_36px_#0009] sm:right-10 sm:h-[430px] sm:w-[105px] lg:h-[480px]" />
          <div className="absolute right-[86px] top-4 h-[245px] w-[175px] rounded-[48%_48%_35%_35%] bg-gradient-to-br from-slate-200 via-white to-slate-500 shadow-2xl sm:right-[115px] sm:top-12 sm:h-[330px] sm:w-[235px]">
            <div className="absolute -top-8 left-5 h-[85px] w-[135px] rounded-t-[70px] border-[12px] border-b-0 border-slate-950 bg-gradient-to-br from-blue-950 to-slate-700 sm:left-8 sm:h-[110px] sm:w-[175px]" />
            <div className="absolute left-[43%] top-10 h-28 w-16 rounded-full bg-amber-700/75 blur-[1px] sm:top-16 sm:h-40 sm:w-20" />
            <div className="absolute -right-7 bottom-7 h-16 w-32 rotate-[-25deg] rounded-3xl border-[10px] border-slate-100 bg-white shadow-xl sm:bottom-10 sm:h-20 sm:w-40" />
            <span className="absolute left-1/2 top-4 -translate-x-1/2 text-[9px] font-black italic text-white sm:text-xs">BDMR</span>
          </div>
          <div className="absolute bottom-14 right-0 h-24 w-24 rounded-full bg-[radial-gradient(circle_at_35%_25%,#ee8b77,#ba171f_55%,#670d16)] shadow-2xl sm:bottom-10 sm:right-3 sm:h-32 sm:w-32"><span className="absolute inset-x-2 top-1/2 rotate-[-35deg] border-y-2 border-dashed border-white/80" /></div>
        </div>
        <div className="absolute bottom-[68px] left-1/2 flex -translate-x-1/2 gap-3 sm:bottom-[84px]"><i className="size-3 rounded-full bg-red-600" /><i className="size-3 rounded-full bg-white/50" /><i className="size-3 rounded-full bg-white/50" /></div>
      </div>
      <BenefitBar />
    </section>
  );
}
