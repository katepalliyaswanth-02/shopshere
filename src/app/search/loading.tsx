export default function SearchLoading() {
  return (
    <div
      role="status"
      aria-label="Loading search results"
      className="min-h-screen bg-slate-50"
    >
      <div className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 py-5">

          <div className="h-10 w-32 rounded-lg bg-slate-200" />

          <div className="h-12 flex-1 rounded-xl bg-slate-100" />

        </div>

      </div>

      <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 motion-reduce:animate-none sm:px-6 lg:px-8">

        <div className="mb-4 h-5 w-28 rounded bg-slate-200" />

        <div className="mb-4 h-10 w-3/4 rounded bg-slate-200" />

        <div className="mb-8 h-5 w-36 rounded bg-slate-200" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">

          {/* Filter Skeleton */}
          <div className="hidden space-y-6 rounded-2xl border border-slate-200 bg-white p-5 lg:block">

            <div className="h-6 w-24 rounded bg-slate-200" />

            {Array.from(
              { length: 5 },
              (_, index) => (
                <div
                  key={index}
                  className="space-y-3"
                >
                  <div className="h-4 w-24 rounded bg-slate-200" />

                  <div className="h-11 rounded-lg bg-slate-100" />
                </div>
              )
            )}

            <div className="h-12 rounded-xl bg-slate-200" />

          </div>

          {/* Results Skeleton */}
          <div className="min-w-0">

            <div className="mb-5 h-16 rounded-xl border border-slate-200 bg-white" />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

              {Array.from(
                { length: 6 },
                (_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="aspect-square bg-slate-200" />

                    <div className="space-y-4 p-5">

                      <div className="h-4 w-24 rounded bg-slate-200" />

                      <div className="h-6 rounded bg-slate-200" />

                      <div className="h-4 w-32 rounded bg-slate-200" />

                      <div className="h-7 w-24 rounded bg-slate-200" />

                      <div className="h-12 rounded-xl bg-slate-200" />

                    </div>
                  </div>
                )
              )}

            </div>

          </div>

        </div>

      </div>

      <span className="sr-only">
        Loading matching products. Please wait.
      </span>

    </div>
  );
}