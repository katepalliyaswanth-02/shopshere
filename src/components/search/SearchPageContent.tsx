"use client";

import {
  useState,
  useTransition,
} from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";

import SearchFilters from "@/components/search/SearchFilters";
import SearchSort from "@/components/search/SearchSort";
import SearchEmptyState from "@/components/search/SearchEmptyState";

import {
  DEFAULT_SEARCH_OPTIONS,
  SEARCH_CONFIG,
} from "@/config/search";

import type { PaginationMeta } from "@/types/api";

import {
  buildSearchUrl,
  countActiveFilters,
} from "@/lib/searchParams";

import {
  formatCurrency,
} from "@/lib/formatCurrency";

import type {
  SearchOptions,
  SearchResult,
  SearchFilters as SearchFiltersValue,
  SearchSortOption,
} from "@/types/search";

type SearchPageContentProps = {
  options: SearchOptions;
  result: SearchResult;
  categories: readonly string[];
  brands: readonly string[];
  pagination: PaginationMeta;
};

export default function SearchPageContent({
  options,
  result, categories, brands, pagination,
}: SearchPageContentProps) {
  const router = useRouter();

  const [isPending, startTransition] =
    useTransition();

  const [showMobileFilters, setShowMobileFilters] =
    useState(false);

  const activeFilterCount =
    countActiveFilters(options);

  function pageUrl(page: number) {
    const url = buildSearchUrl(options);
    return page === 1 ? url : `${url}${url.includes("?") ? "&" : "?"}page=${page}`;
  }

  function updateSearch(
    nextOptions: SearchOptions
  ) {
    startTransition(() => {
      router.push(
        buildSearchUrl(nextOptions),
        { scroll: false }
      );
    });
  }

  function handleApplyFilters(
    filters: SearchFiltersValue
  ) {
    updateSearch({
      ...options,
      ...filters,
    });

    setShowMobileFilters(false);
  }

  function handleSortChange(
    sort: SearchSortOption
  ) {
    updateSearch({
      ...options,
      sort,
    });
  }

  function handleResetFilters() {
    updateSearch({
      ...DEFAULT_SEARCH_OPTIONS,
      query: options.query,
      sort: options.sort,
    });

    setShowMobileFilters(false);
  }

  const filterChips: {
    label: string;
    reset: Partial<SearchOptions>;
  }[] = [];

  if (options.category !== SEARCH_CONFIG.ALL) {
    filterChips.push({
      label: options.category,
      reset: {
        category: SEARCH_CONFIG.ALL,
      },
    });
  }

  if (options.brand !== SEARCH_CONFIG.ALL) {
    filterChips.push({
      label: options.brand,
      reset: {
        brand: SEARCH_CONFIG.ALL,
      },
    });
  }

  if (options.minPrice !== null) {
    filterChips.push({
      label: `Min ${formatCurrency(options.minPrice)}`,
      reset: {
        minPrice: null,
      },
    });
  }

  if (options.maxPrice !== null) {
    filterChips.push({
      label: `Max ${formatCurrency(options.maxPrice)}`,
      reset: {
        maxPrice: null,
      },
    });
  }

  if (options.minRating > 0) {
    filterChips.push({
      label: `${options.minRating}+ stars`,
      reset: {
        minRating: 0,
      },
    });
  }

  if (options.inStockOnly) {
    filterChips.push({
      label: "In Stock",
      reset: {
        inStockOnly: false,
      },
    });
  }

  const filtersKey = JSON.stringify({
    category: options.category,
    brand: options.brand,
    minPrice: options.minPrice,
    maxPrice: options.maxPrice,
    minRating: options.minRating,
    inStockOnly: options.inStockOnly,
  });

  return (
    <main
      aria-busy={isPending}
      className="flex-1"
    >
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-sm text-slate-500"
        >
          <Link
            href="/"
            className="hover:text-indigo-600"
          >
            Home
          </Link>

          <ChevronRight
            size={15}
            aria-hidden="true"
          />

          <span
            aria-current="page"
            className="font-semibold text-slate-900"
          >
            Search
          </span>
        </nav>

        {/* Search Heading */}
        <section className="mb-7">

          <h1 className="break-words text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {options.query
              ? `Search results for "${options.query}"`
              : "Explore All Products"}
          </h1>

          <p
            role="status"
            className="mt-3 text-sm text-slate-500"
          >
            {isPending
              ? "Updating search results..."
              : `${result.totalResults} ${
                  result.totalResults === 1
                    ? "product"
                    : "products"
                } found`}
          </p>

        </section>

        {/* Mobile Filter Button */}
        <button
          type="button"
          aria-expanded={showMobileFilters}
          aria-controls="search-filter-panel"
          onClick={() =>
            setShowMobileFilters(
              (current) => !current
            )
          }
          className="mb-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 lg:hidden"
        >
          <SlidersHorizontal
            size={19}
            aria-hidden="true"
          />

          {showMobileFilters
            ? "Hide Filters"
            : "Show Filters"}

          {activeFilterCount > 0 &&
            ` (${activeFilterCount})`}
        </button>

        {/* Search Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">

          {/* Filter Sidebar */}
          <div
            id="search-filter-panel"
            className={
              showMobileFilters
                ? "block min-w-0"
                : "hidden min-w-0 lg:block"
            }
          >
            <SearchFilters
              key={filtersKey}
              filters={options}
              categories={categories}
              brands={brands}
              onApply={handleApplyFilters}
              onReset={handleResetFilters}
            />
          </div>

          {/* Search Results */}
          <div className="min-w-0">

            {/* Sorting Toolbar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">

              <p className="text-sm font-semibold text-slate-700">
                {result.totalResults} Results
              </p>

              <SearchSort
                value={options.sort}
                onChange={handleSortChange}
              />

            </div>

            {/* Active Filters */}
            {filterChips.length > 0 && (
              <div className="mb-6 flex flex-wrap items-center gap-2">

                {filterChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    aria-label={`Remove filter: ${chip.label}`}
                    onClick={() =>
                      updateSearch({
                        ...options,
                        ...chip.reset,
                      })
                    }
                    className="inline-flex min-h-9 max-w-full items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    <span className="break-words">
                      {chip.label}
                    </span>

                    <X
                      size={14}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-2 py-2 text-xs font-semibold text-slate-500 hover:text-indigo-600"
                >
                  Clear All
                </button>

              </div>
            )}

            {/* Product Results */}
            <div
              className={
                isPending
                  ? "pointer-events-none opacity-60"
                  : ""
              }
              inert={isPending}
            >
              {result.products.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                  {result.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}

                </div>
              ) : (
                <SearchEmptyState
                  query={options.query}
                  hasFilters={activeFilterCount > 0}
                  onResetFilters={handleResetFilters}
                />
              )}
            </div>
            {pagination.totalPages > 1 || pagination.page > 1 ? (
              <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-4">
                {pagination.page > 1 && <Link href={pageUrl(Math.max(1, Math.min(pagination.page - 1, pagination.totalPages)))}>Previous</Link>}
                <span>Page {pagination.page} of {pagination.totalPages}</span>
                {pagination.hasNextPage && <Link href={pageUrl(pagination.page + 1)}>Next</Link>}
              </nav>
            ) : null}

          </div>

        </div>

      </div>
    </main>
  );
}