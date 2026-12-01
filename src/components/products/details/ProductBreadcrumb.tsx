import Link from "next/link";
import { ChevronRight } from "lucide-react";

type ProductBreadcrumbProps = {
  category: string;
  productName: string;
};

export default function ProductBreadcrumb({
  category,
  productName,
}: ProductBreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6"
    >
      <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <li>
          <Link
            href="/"
            className="hover:text-indigo-600"
          >
            Home
          </Link>
        </li>

        <li aria-hidden="true">
          <ChevronRight size={15} />
        </li>

        <li>
          <Link
            href="/#products"
            className="hover:text-indigo-600"
          >
            Products
          </Link>
        </li>

        <li aria-hidden="true">
          <ChevronRight size={15} />
        </li>

        <li>{category}</li>

        <li aria-hidden="true">
          <ChevronRight size={15} />
        </li>

        <li
          aria-current="page"
          className="font-semibold text-slate-900"
        >
          {productName}
        </li>
      </ol>
    </nav>
  );
}