import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";
import { companyDetails } from "@/lib/site-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <StoreHeader />
      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-[.9fr_1.1fr]">
        <section>
          <p className="text-xs font-bold tracking-[.22em] text-red-600">GET IN TOUCH</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Talk cricket with us.</h1>
          <p className="mt-4 max-w-lg leading-relaxed text-slate-600">Ask BDMR about a product, availability, sizing or a bulk requirement. The team can confirm current pricing and order details.</p>
          <div className="mt-8 space-y-4">
            <a href={"tel:" + companyDetails.phoneLink} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-red-600">
              <Card size="sm" className="flex-row items-start gap-3 p-4 transition-colors hover:bg-slate-50">
                <Phone className="mt-0.5 text-red-600" />
                <span><b className="block">Call BDMR</b><span className="text-sm text-slate-600">{companyDetails.phoneDisplay}</span></span>
              </Card>
            </a>
            <a href={"https://maps.google.com/?q=" + encodeURIComponent(companyDetails.address)} target="_blank" rel="noreferrer" className="block rounded-xl focus-visible:outline-2 focus-visible:outline-red-600">
              <Card size="sm" className="flex-row items-start gap-3 p-4 transition-colors hover:bg-slate-50">
                <MapPin className="mt-0.5 text-red-600" />
                <span><b className="block">Visit us</b><span className="text-sm text-slate-600">{companyDetails.address}</span></span>
              </Card>
            </a>
            <a href="https://www.bdmrcricket.com/" target="_blank" rel="noreferrer" className="block rounded-xl focus-visible:outline-2 focus-visible:outline-red-600">
              <Card size="sm" className="flex-row items-start gap-3 p-4 transition-colors hover:bg-slate-50">
                <Mail className="mt-0.5 text-red-600" />
                <span><b className="block">Company website</b><span className="text-sm text-slate-600">bdmrcricket.com</span></span>
              </Card>
            </a>
          </div>
        </section>
        <Card className="border bg-white shadow-sm">
          <CardHeader className="px-5 pt-5 sm:px-8 sm:pt-8">
            <CardTitle className="text-2xl font-extrabold">Send an enquiry</CardTitle>
            <CardDescription>Share what you’re looking for and the BDMR team can follow up.</CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5 sm:px-8 sm:pb-8">
            <form className="mt-2 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold">Your name<Input name="name" className="h-11 font-normal" placeholder="Name" /></label>
              <label className="grid gap-1.5 text-sm font-semibold">Phone number<Input name="phone" type="tel" className="h-11 font-normal" placeholder="+91" /></label>
              <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Email address<Input name="email" type="email" className="h-11 font-normal" placeholder="you@example.com" /></label>
              <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Product or category<Input name="product" className="h-11 font-normal" placeholder="What are you interested in?" /></label>
              <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">How can we help?<Textarea name="message" className="min-h-32 resize-y bg-white font-normal" placeholder="Tell us about the product, quantity or question." /></label>
              <Button className="h-11 bg-red-600 text-sm font-bold text-white hover:bg-red-700 sm:col-span-2" render={<a href="https://www.bdmrcricket.com/contact-us.html" target="_blank" rel="noreferrer" />}>
                Continue to official enquiry form
              </Button>
              <p className="text-xs text-slate-500 sm:col-span-2">The fields above are a frontend preview. Continue to BDMR’s official inquiry page to submit your request.</p>
            </form>
            <Link href="/about" className="mt-6 inline-block text-sm font-semibold text-red-700 underline">Learn about BDMR</Link>
          </CardContent>
        </Card>
      </main>
      <StoreFooter />
    </div>
  );
}
