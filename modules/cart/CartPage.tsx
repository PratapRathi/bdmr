import { CartFeature } from "@/modules/cart/CartFeature";

export function CartPage() {
  return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-red-700">Your selection</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Shopping cart</h1>
        <p className="mt-2 mb-7 text-sm text-slate-600">Review your cricket gear before checkout.</p>
        <CartFeature />
      </main>
  );
}
