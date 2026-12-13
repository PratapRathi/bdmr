export default function ProductLoading() {
  return (
    <main aria-label="Loading product" aria-busy="true" className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8">
      <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-slate-100" />
        <div className="space-y-5 py-6">
          <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-4/5 animate-pulse rounded bg-slate-200" />
          <div className="h-7 w-32 animate-pulse rounded bg-slate-100" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    </main>
  );
}
