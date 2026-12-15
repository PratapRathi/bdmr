export default function OrderHistoryLoading() {
  return (
    <main aria-label="Loading order history" className="mx-auto w-full max-w-5xl flex-1 animate-pulse px-4 py-8 sm:px-8 sm:py-12">
      <div className="h-4 w-24 rounded bg-slate-100" />
      <div className="mt-8 h-10 w-56 rounded bg-slate-100" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-slate-100" />
      <div className="mt-8 grid gap-4">
        {[0, 1, 2].map((item) => <div key={item} className="h-36 rounded-2xl border border-slate-200 bg-white p-5"><div className="h-5 w-48 rounded bg-slate-100" /><div className="mt-4 h-4 w-64 rounded bg-slate-100" /><div className="mt-5 h-7 w-32 rounded-full bg-slate-100" /></div>)}
      </div>
    </main>
  );
}
