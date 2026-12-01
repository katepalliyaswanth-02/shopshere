import type {
  ProductSpecification,
} from "@/types/productDetails";

type ProductSpecificationsProps = {
  specifications: readonly ProductSpecification[];
};

export default function ProductSpecifications({
  specifications,
}: ProductSpecificationsProps) {
  if (specifications.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="text-2xl font-extrabold text-slate-900">
        Product Specifications
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Detailed information about this product.
      </p>

      <dl className="mt-6 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
        {specifications.map((specification, index) => (
          <div
            key={`${specification.label}-${index}`}
            className={`grid grid-cols-1 gap-2 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] ${
              index % 2 === 0
                ? "bg-slate-50"
                : "bg-white"
            }`}
          >
            <dt className="text-sm font-semibold text-slate-600">
              {specification.label}
            </dt>

            <dd className="break-words text-sm font-medium text-slate-900">
              {specification.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}