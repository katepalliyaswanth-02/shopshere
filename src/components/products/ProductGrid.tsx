"use client";

import { useState } from "react";
import {
  ArrowUpDown,
  SlidersHorizontal,
  RotateCcw,
  X,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";
import ProductEmptyState from "@/components/products/ProductEmptyState";

import { products } from "@/data/products";

import {
  SORT_OPTIONS,
  getCategories,
  getCategoryCount,
  filterProducts,
  sortProducts,
  getSortLabel,
} from "@/lib/productUtils";

import type { SortOption } from "@/lib/productUtils";

// Generate categories from static product data
const CATEGORIES = getCategories(products);

export default function ProductGrid() {
  // 1. Category state
  const [selectedCategory, setSelectedCategory] =
    useState("All");

  // 2. Sorting state
  const [sortOption, setSortOption] =
    useState<SortOption>("default");

  // 3. Detect active selections
  const hasActiveFilters =
    selectedCategory !== "All" ||
    sortOption !== "default";

  // 4. Get selected sorting label
  const selectedSortLabel = getSortLabel(sortOption);

  // 5. Filter products
  const filteredProducts = filterProducts(
    products,
    selectedCategory
  );

  // 6. Sort filtered products
  const sortedProducts = sortProducts(
    filteredProducts,
    sortOption
  );

  // 7. Detect empty catalog
  const isCatalogEmpty = products.length === 0;

  // 8. Reset selections
  const resetFilters = () => {
    setSelectedCategory("All");
    setSortOption("default");
  };

  return (
    <section
      id="products"
      aria-labelledby="featured-products-heading"
      className="scroll-mt-36 bg-slate-50 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">

        {/* SECTION HEADER */}
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="featured-products-heading"
              className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl"
            >
              Featured Products
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Discover our latest collection of amazing products.
            </p>
          </div>

          <span className="inline-flex w-fit rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
            {products.length} Total Products
          </span>
        </div>

        {/* CATEGORY NAVIGATION TARGET */}
        <div id="categories" className="scroll-mt-40">

          {/* FILTER AND SORT TOOLBAR */}
          {!isCatalogEmpty && (
            <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              {/* TOOLBAR HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <SlidersHorizontal
                      size={20}
                      aria-hidden="true"
                    />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Filter & Sort
                    </h3>

                    <p className="text-xs text-slate-500">
                      Find the right products for you
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetFilters}
                  disabled={!hasActiveFilters}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
                >
                  <RotateCcw
                    size={16}
                    aria-hidden="true"
                  />

                  Reset All
                </button>
              </div>

              {/* FILTER CONTROLS */}
              <div className="flex flex-col gap-6 p-4 sm:p-6 lg:flex-row lg:items-end lg:justify-between">

                {/* CATEGORY FILTERS */}
                <div className="min-w-0 flex-1">
                  <h4 className="mb-3 text-sm font-bold text-slate-800">
                    Shop by Category
                  </h4>

                  <div
                    role="group"
                    aria-label="Filter products by category"
                    className="flex flex-wrap gap-2 sm:gap-3"
                  >
                    {CATEGORIES.map((category) => {
                      const isSelected =
                        selectedCategory === category;

                      const categoryCount =
                        getCategoryCount(
                          products,
                          category
                        );

                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() =>
                            setSelectedCategory(category)
                          }
                          aria-pressed={isSelected}
                          className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                              : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                          }`}
                        >
                          <span>{category}</span>

                          <span
                            className={`rounded-full px-2 py-0.5 text-xs ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {categoryCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* SORTING DROPDOWN */}
                <div className="w-full shrink-0 sm:w-64">
                  <label
                    htmlFor="product-sort"
                    className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800"
                  >
                    <ArrowUpDown
                      size={16}
                      className="text-indigo-600"
                      aria-hidden="true"
                    />

                    Sort Products
                  </label>

                  <select
                    id="product-sort"
                    value={sortOption}
                    onChange={(event) =>
                      setSortOption(
                        event.target.value as SortOption
                      )
                    }
                    className="min-h-11 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none transition-colors hover:border-indigo-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ACTIVE SELECTIONS */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-slate-50/80 px-4 py-4 sm:px-6">

                  <span className="text-sm font-semibold text-slate-600">
                    Active selections:
                  </span>

                  {selectedCategory !== "All" && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCategory("All")
                      }
                      aria-label={`Remove category filter: ${selectedCategory}`}
                      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      {selectedCategory}

                      <X
                        size={14}
                        aria-hidden="true"
                      />
                    </button>
                  )}

                  {sortOption !== "default" && (
                    <button
                      type="button"
                      onClick={() =>
                        setSortOption("default")
                      }
                      aria-label={`Remove sorting: ${selectedSortLabel}`}
                      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      {selectedSortLabel}

                      <X
                        size={14}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* PRODUCT RESULTS SUMMARY */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p
              aria-live="polite"
              aria-atomic="true"
              className="text-sm text-slate-600"
            >
              Showing{" "}

              <span className="font-bold text-slate-900">
                {sortedProducts.length}
              </span>

              {" "}of{" "}

              <span className="font-bold text-slate-900">
                {products.length}
              </span>

              {" "}products
            </p>

            {!isCatalogEmpty && (
              <span className="text-sm font-medium text-slate-500">
                {selectedCategory === "All"
                  ? "All categories"
                  : selectedCategory}
              </span>
            )}
          </div>

          {/* EMPTY CATALOG */}
          {isCatalogEmpty ? (
            <ProductEmptyState type="catalog" />

          /* EMPTY FILTERED RESULTS */
          ) : sortedProducts.length === 0 ? (
            <ProductEmptyState
              type="filtered"
              onReset={resetFilters}
            />

          /* AVAILABLE PRODUCTS */
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
