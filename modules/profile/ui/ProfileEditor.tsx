import { BadgeCheck, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProfileDraft } from "@/modules/profile/types";

type ProfileEditorProps = {
  profile: ProfileDraft;
  isReady: boolean;
  saved: boolean;
  update: <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => void;
  updateAddress: (key: keyof ProfileDraft["shipping_address"], value: string) => void;
  save: () => void;
};

export function ProfileEditor({ profile, isReady, saved, update, updateAddress, save }: ProfileEditorProps) {
  if (!isReady) return <p role="status" className="py-12 text-center text-sm text-slate-500">Loading your profile…</p>;

  return (
    <form onSubmit={(event) => { event.preventDefault(); save(); }} className="grid gap-7">
      <section>
        <h2 className="text-lg font-extrabold">Contact details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold">First name<Input autoComplete="given-name" value={profile.first_name ?? ""} onChange={(event) => update("first_name", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Last name<Input autoComplete="family-name" value={profile.last_name ?? ""} onChange={(event) => update("last_name", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Email address<Input autoComplete="email" type="email" value={profile.email_address ?? ""} onChange={(event) => update("email_address", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Mobile number<Input autoComplete="tel" inputMode="tel" value={profile.mobile ?? profile.phone ?? ""} onChange={(event) => { update("mobile", event.target.value); update("phone", event.target.value); }} /></label>
        </div>
      </section>
      <section>
        <h2 className="text-lg font-extrabold">Delivery address</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Address<Input autoComplete="street-address" value={profile.shipping_address.address ?? ""} onChange={(event) => updateAddress("address", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">City<Input autoComplete="address-level2" value={profile.shipping_address.city ?? ""} onChange={(event) => updateAddress("city", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">State<Input autoComplete="address-level1" value={profile.shipping_address.state ?? ""} onChange={(event) => updateAddress("state", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">PIN code<Input autoComplete="postal-code" inputMode="numeric" value={profile.shipping_address.postal_code ?? ""} onChange={(event) => updateAddress("postal_code", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Country<Input autoComplete="country-name" value={profile.shipping_address.country ?? "India"} onChange={(event) => updateAddress("country", event.target.value)} /></label>
        </div>
      </section>
      <div className="flex flex-col items-start gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="flex items-center gap-2 text-sm text-slate-600">{saved && <><BadgeCheck size={18} className="text-emerald-600" /> Profile draft saved on this device.</>}</p>
        <Button type="submit" className="h-11 w-full rounded-xl bg-red-600 px-6 font-bold text-white hover:bg-red-700 sm:w-auto"><Save /> Save profile</Button>
      </div>
      <p className="text-xs leading-relaxed text-slate-500">This is a local preview profile. When Shopify customer accounts are connected, these details can be loaded from and saved to your authenticated profile.</p>
    </form>
  );
}
