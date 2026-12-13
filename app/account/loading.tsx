export default function AccountLoading() {
  return (
    <main aria-label="Loading your profile" aria-busy="true" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
      <div className="mt-3 h-10 w-52 animate-pulse rounded bg-slate-200" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-slate-100" />
      <div className="mt-8 space-y-8 rounded-2xl border border-slate-100 p-5 sm:p-8">
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="h-11 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    </main>
  );
}
