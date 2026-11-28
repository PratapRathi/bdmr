import { ArrowRight, Mail, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const stories = ["BDMR Pro Bat Review", "Bat Making Process", "Grade Selection Guide"];

export function StoreAside() {
  return (
    <aside className="block space-y-4 px-4 pb-5 sm:px-8">
      <section className="rounded-xl bg-gradient-to-br from-red-700 to-red-950 p-5 text-white shadow-lg"><h2 className="text-xl font-extrabold">Deals & Offers</h2><p className="mt-1 text-sm text-white/85">Explore exclusive offers, combo deals and seasonal discounts on BDMR gear.</p><Button className="mt-3 h-8 rounded-full bg-white px-4 text-xs font-bold text-red-700 hover:bg-red-50">View offers <ArrowRight size={13} /></Button></section>
      <section className="rounded-xl bg-white p-3 shadow-lg"><div className="flex items-center justify-between px-1 pb-2"><h2 className="font-bold">What’s New at BDMR</h2><a href="#journal" className="text-xs text-slate-600">View all →</a></div><div className="grid grid-cols-3 gap-2">{stories.map((story) => <a href="#journal" key={story} className="relative flex aspect-[.72] items-end overflow-hidden rounded-lg bg-gradient-to-br from-slate-700 to-slate-950 p-2 text-[10px] font-bold text-white"><span className="absolute left-1/2 top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/50"><Play size={13} fill="white" /></span><span>{story}</span></a>)}</div></section>
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-700 to-slate-950 p-5 text-white"><div className="absolute -right-5 bottom-0 text-8xl text-white/10">⌂</div><h2 className="text-lg font-bold">Our Legacy</h2><p className="mt-2 max-w-64 text-xs leading-relaxed text-white/85">A cricket equipment maker from Meerut, BDMR has built its history around craft, manufacturing and quality control.</p><Button render={<Link href="/about" />} className="mt-3 h-8 rounded-full bg-red-600 px-4 text-xs font-bold text-white hover:bg-red-700">Know more <ArrowRight size={13} /></Button></section>
      <section className="rounded-xl bg-[#111e29] p-5 text-white"><div className="flex items-center gap-3"><Mail size={25} /><div><h2 className="text-sm font-bold">Stay Updated with BDMR</h2><p className="text-[10px] text-white/75">Get new launches, offers and cricket gear updates.</p></div></div><div className="mt-3 flex overflow-hidden rounded-md bg-white"><input className="min-w-0 flex-1 px-3 py-2 text-xs text-slate-900 outline-none" placeholder="Enter your email address" /><button className="bg-red-600 px-4 text-xs font-bold">Subscribe</button></div></section>
    </aside>
  );
}
