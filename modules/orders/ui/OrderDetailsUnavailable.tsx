import Link from "next/link";

export function OrderDetailsUnavailable() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <Link href="/account/orders" className="text-sm font-semibold text-slate-600 underline underline-offset-2">Back to order history</Link>
      <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-5 sm:p-7">
        <h1 className="text-2xl font-black text-red-900">Order details are unavailable</h1>
        <p className="mt-2 text-sm leading-relaxed text-red-800">Please try again later or contact the store if you need help with this order.</p>
      </div>
    </main>
  );
}
