import { BadgeCheck, LoaderCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { countries } from "@/modules/profile/countries";
import type { ProfileDraft } from "@/modules/profile/types";

type ProfileEditorProps = {
  profile: ProfileDraft;
  saved: boolean;
  isSaving: boolean;
  errors: string[];
  update: <K extends Exclude<keyof ProfileDraft, "shipping_address" | "address_id">>(key: K, value: ProfileDraft[K]) => void;
  updateAddress: (key: keyof ProfileDraft["shipping_address"], value: string) => void;
  save: () => void;
};

export function ProfileEditor({ profile, saved, isSaving, errors, update, updateAddress, save }: ProfileEditorProps) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); void save(); }} className="grid gap-7">
      <section>
        <h2 className="text-lg font-extrabold">Contact details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold">First name<Input autoComplete="given-name" value={profile.first_name} onChange={(event) => update("first_name", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Last name<Input autoComplete="family-name" value={profile.last_name} onChange={(event) => update("last_name", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Email address<Input autoComplete="email" type="email" value={profile.email_address} readOnly className="bg-slate-50 text-slate-500" /></label>
          <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Phone number<Input autoComplete="tel" inputMode="tel" value={profile.mobile} onChange={(event) => { update("mobile", event.target.value); update("phone", event.target.value); }} /></label>
        </div>
        <p className="mt-2 text-xs text-slate-500">Email address changes are managed through Shopify customer accounts.</p>
      </section>
      <section>
        <h2 className="text-lg font-extrabold">Default delivery address</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Address line 1<Input autoComplete="address-line1" required value={profile.shipping_address.address} onChange={(event) => updateAddress("address", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Address line 2<Input autoComplete="address-line2" value={profile.shipping_address.address2} onChange={(event) => updateAddress("address2", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">City<Input autoComplete="address-level2" required value={profile.shipping_address.city} onChange={(event) => updateAddress("city", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">State / region code<Input autoComplete="address-level1" value={profile.shipping_address.state} onChange={(event) => updateAddress("state", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Postal code<Input autoComplete="postal-code" inputMode="numeric" value={profile.shipping_address.postal_code} onChange={(event) => updateAddress("postal_code", event.target.value)} /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Country
            <select
              autoComplete="country"
              required
              value={profile.shipping_address.country_code || "IN"}
              onChange={(event) => updateAddress("country_code", event.target.value)}
              className="h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 py-1 text-base text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>{country.name}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">Choose the country for this address and enter the region code Shopify expects for that country.</p>
      </section>
      <div className="flex flex-col items-start gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div aria-live="polite" className="text-sm text-slate-600">
          {saved && <span className="flex items-center gap-2"><BadgeCheck size={18} className="text-emerald-600" /> Profile updated in Shopify.</span>}
          {errors.length > 0 && <ul className="list-inside list-disc text-red-700" role="alert">{errors.map((error, index) => <li key={`${index}-${error}`}>{error}</li>)}</ul>}
        </div>
        <Button type="submit" disabled={isSaving} className="h-11 w-full rounded-xl bg-red-600 px-6 font-bold text-white hover:bg-red-700 sm:w-auto">
          {isSaving ? <LoaderCircle className="animate-spin" /> : <Save />}
          {isSaving ? "Saving…" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
