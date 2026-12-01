import { PackageOpen } from "lucide-react";

export default function HomepageCatalogEmpty() {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <div className="mb-4 rounded-full bg-gray-100 p-5">
        <PackageOpen
          aria-hidden="true"
          className="h-10 w-10 text-gray-500"
        />
      </div>

      <h3 className="text-xl font-semibold text-gray-900">
        No products available
      </h3>

      <p className="mt-2 max-w-md text-sm text-gray-600">
        Our catalog is currently empty. Please check
        back soon for new products.
      </p>
    </div>
  );
}
