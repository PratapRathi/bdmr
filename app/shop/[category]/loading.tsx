export default function CategoryLoading() {
  return (
    <main aria-label="Loading products" aria-busy="true" className="mx-auto min-h-screen max-w-6xl px-5 py-8 sm:px-8">
      <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
          <div className="h-12 w-2/3 animate-pulse rounded bg-slate-200" />
          <div className="h-5 w-full max-w-xl animate-pulse rounded bg-slate-100" />
          <div className="h-5 w-4/5 max-w-xl animate-pulse rounded bg-slate-100" />
        </div>
        <div className="hidden aspect-2/1 animate-pulse rounded-2xl bg-slate-100 lg:block" />
      </div>
      <div className="mt-8 flex gap-2">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-9 w-28 animate-pulse rounded-full bg-slate-100" />)}
      </div>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-slate-100">
            <div className="aspect-square animate-pulse bg-slate-100" />
            <div className="space-y-3 p-4">
              <div className="h-4 animate-pulse rounded bg-slate-100" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
