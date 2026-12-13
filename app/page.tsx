import { Suspense } from "react";
import { LandingPage } from "@/modules/dashboard/ui/LandingPage";

export default function Home() {
  return (
    <Suspense fallback={<div aria-label="Loading storefront" className="mx-auto min-h-screen w-full max-w-360 animate-pulse px-4 py-8"><div className="aspect-[2.5/1] rounded-2xl bg-slate-200" /></div>}>
      <LandingPage />
    </Suspense>
  );
}
