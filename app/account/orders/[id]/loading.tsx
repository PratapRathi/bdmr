export default function OrderDetailsLoading() {
  return (
    <main aria-label="Loading order details" className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-4 py-8 sm:px-8 sm:py-12">
      <div className="h-4 w-32 rounded bg-slate-100" />
      <div className="mt-8 h-10 w-64 rounded bg-slate-100" />
      <div className="mt-4 h-7 w-48 rounded-full bg-slate-100" />
      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_320px]"><div className="grid gap-5"><div className="h-64 rounded-2xl border border-slate-200 bg-white" /><div className="h-40 rounded-2xl border border-slate-200 bg-white" /></div><div className="h-60 rounded-2xl border border-slate-200 bg-white" /></div>
    </main>
  );
}
