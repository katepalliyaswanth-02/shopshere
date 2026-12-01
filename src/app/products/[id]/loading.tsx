export default function ProductLoading() {
  return (
    <main
      role="status"
      aria-label="Loading product details"
      className="min-h-screen bg-slate-50"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        <div className="animate-pulse space-y-6 motion-reduce:animate-none">

          <div className="h-5 w-48 rounded bg-slate-200" />

          <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-2">

            <div className="aspect-square rounded-xl bg-slate-200" />

            <div className="space-y-5">

              <div className="h-5 w-24 rounded bg-slate-200" />

              <div className="h-10 w-full rounded bg-slate-200" />

              <div className="h-6 w-40 rounded bg-slate-200" />

              <div className="h-24 rounded-xl bg-slate-200" />

              <div className="h-5 w-full rounded bg-slate-200" />

              <div className="h-5 w-3/4 rounded bg-slate-200" />

              <div className="h-5 w-2/3 rounded bg-slate-200" />

              <div className="h-12 rounded-xl bg-slate-200" />

              <div className="h-12 rounded-xl bg-slate-200" />

            </div>
          </div>

        </div>

        <span className="sr-only">
          Loading product details. Please wait.
        </span>

      </div>
    </main>
  );
}