import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function StoreAside() {
  return (
    <aside className="block w-full space-y-4 pb-5">
      <section className="relative overflow-hidden rounded-xl bg-linear-to-br from-slate-700 to-slate-950 p-5 text-white">
        <div className="absolute -right-5 bottom-0 text-8xl text-white/10">⌂</div>
        <h2 className="text-lg font-bold">Our Legacy</h2>
        <p className="mt-2 max-w-64 text-xs leading-relaxed text-white/85">
          A cricket equipment maker from Meerut, BDMR has built its history around craft, manufacturing and quality
          control.
        </p>
        <Button
          render={<Link href="/about" />}
          className="mt-3 h-8 rounded-full bg-red-600 px-4 text-xs font-bold text-white hover:bg-red-700"
        >
          Know more <ArrowRight size={13} />
        </Button>
      </section>
      <section className="rounded-xl bg-[#111e29] p-5 text-white">
        <div className="flex items-center gap-3">
          <Mail size={25} />
          <div>
            <h2 className="text-sm font-bold">Stay Updated with BDMR</h2>
            <p className="text-[10px] text-white/75">Get new launches, offers and cricket gear updates.</p>
          </div>
        </div>
        <div className="mt-3 flex overflow-hidden rounded-md bg-white">
          <Input
            aria-label="Newsletter email address"
            className="h-10 min-w-0 flex-1 rounded-none border-0 px-3 py-2 text-xs text-slate-900 focus-visible:ring-0"
            placeholder="Enter your email address"
            type="email"
          />
          <Button className="h-10 rounded-[10px] bg-red-600 px-4 text-xs font-bold text-white hover:bg-red-700">
            Subscribe
          </Button>
        </div>
      </section>
    </aside>
  );
}
