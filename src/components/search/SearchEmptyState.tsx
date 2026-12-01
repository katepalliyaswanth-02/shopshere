"use client";

import Link from "next/link";

import {
  SearchX,
  RotateCcw,
  ArrowRight,
} from "lucide-react";

type SearchEmptyStateProps = {
  query: string;
  hasFilters: boolean;
  onResetFilters: () => void;
};

export default function SearchEmptyState({
  query,
  hasFilters,
  onResetFilters,
}: SearchEmptyStateProps) {
  return (
    <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">

      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-50">
        <SearchX
          size={45}
          strokeWidth={1.5}
          className="text-indigo-600"
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-6 text-2xl font-extrabold text-slate-900">
        No Products Found
      </h2>

      <p className="mt-3 max-w-md break-words text-sm leading-7 text-slate-500">
        {query
          ? `We couldn't find products matching "${query}" with your current filters.`
          : "No products match your current filters."}
      </p>

      <p className="mt-2 text-sm text-slate-500">
        Try a different keyword, brand, category
        or price range.
      </p>

      <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">

        {hasFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw
              size={17}
              aria-hidden="true"
            />

            Reset Filters
          </button>
        )}

        <Link
          href="/search"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse All Products

          <ArrowRight
            size={17}
            aria-hidden="true"
          />
        </Link>

      </div>

    </section>
  );
}