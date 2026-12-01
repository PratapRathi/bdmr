import { StoreHeader } from "@/components/StoreHeader";
import { StoreFooter } from "@/components/StoreFooter";
import { Card, CardContent } from "@/components/ui/card";
import { ProfileEditor } from "@/modules/profile/ui/ProfileEditor";

export function ProfilePage() {
  return (
    <div className="min-h-screen bg-white text-slate-950">
      <StoreHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-red-700">Your BDMR account</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Profile</h1>
        <p className="mt-2 mb-7 text-sm leading-relaxed text-slate-600">Keep your contact and delivery details handy for future orders.</p>
        <Card className="rounded-2xl border-slate-200 shadow-sm"><CardContent className="p-5 sm:p-8"><ProfileEditor /></CardContent></Card>
      </main>
      <StoreFooter />
    </div>
  );
}
