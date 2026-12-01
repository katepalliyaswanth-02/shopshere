export default function HomepageCatalogSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading products"
      aria-busy="true"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      <span className="sr-only">
        Loading products from the catalog...
      </span>

      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm motion-reduce:animate-none"
        >
          <div className="aspect-square rounded-lg bg-gray-200" />

          <div className="mt-4 space-y-3">
            <div className="h-3 w-1/3 rounded bg-gray-200" />

            <div className="h-5 w-full rounded bg-gray-200" />

            <div className="h-4 w-2/3 rounded bg-gray-200" />

            <div className="h-6 w-1/2 rounded bg-gray-200" />

            <div className="h-10 w-full rounded-lg bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
