import Link from "next/link";

export function OrderHistoryUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-red-700">Your BDMR account</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">Order history</h1>
      <div className="mt-7 rounded-2xl border border-red-100 bg-red-50 p-5 sm:p-7">
        <p className="font-bold text-red-900">Your orders could not be loaded right now.</p>
        <p className="mt-2 text-sm leading-relaxed text-red-800">Please try again in a moment. If this keeps happening, contact the store.</p>
        <button type="button" onClick={onRetry} className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-800 shadow-sm">Try again</button>
        <Link href="/account" className="ml-4 text-sm font-semibold text-slate-700 underline underline-offset-2">Back to profile</Link>
      </div>
    </main>
  );
}
