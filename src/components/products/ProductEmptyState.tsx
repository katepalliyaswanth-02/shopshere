"use client";

import {
  PackageSearch,
  PackageOpen,
  RotateCcw,
} from "lucide-react";

type ProductEmptyStateProps =
  | {
      type: "catalog";
      onReset?: never;
    }
  | {
      type: "filtered";
      onReset: () => void;
    };

export default function ProductEmptyState(
  props: ProductEmptyStateProps
) {
  const isCatalogEmpty = props.type === "catalog";

  const EmptyIcon = isCatalogEmpty
    ? PackageOpen
    : PackageSearch;

  const title = isCatalogEmpty
    ? "No products available"
    : "No products found";

  const description = isCatalogEmpty
    ? "Our product collection is currently empty. Please check back later."
    : "We could not find any products matching your current selections. Try resetting your filters.";

  return (
    <div
      role="status"
      className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"
    >
      {/* Empty state icon */}
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
        <EmptyIcon
          size={44}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>

      {/* Empty state heading */}
      <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
        {title}
      </h3>

      {/* Empty state description */}
      <p className="mt-3 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
        {description}
      </p>

      {/* Reset button for filtered results */}
      {props.type === "filtered" && (
        <button
          type="button"
          onClick={props.onReset}
          className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <RotateCcw
            size={18}
            aria-hidden="true"
          />

          Reset All Filters
        </button>
      )}

      {/* Message for empty catalog */}
      {isCatalogEmpty && (
        <span className="mt-6 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">
          New products coming soon
        </span>
      )}
    </div>
  );
}
