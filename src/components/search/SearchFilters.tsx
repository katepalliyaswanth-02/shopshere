"use client";

import {
  useId,
  useState,
} from "react";

import type { FormEvent } from "react";

import {
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import { SEARCH_CONFIG } from "@/config/search";

import type {
  SearchFilters as SearchFiltersValue,
} from "@/types/search";

type SearchFiltersProps = {
  filters: SearchFiltersValue;
  categories: readonly string[];
  brands: readonly string[];
  onApply: (filters: SearchFiltersValue) => void;
  onReset: () => void;
};

export default function SearchFilters({
  filters,
  categories,
  brands,
  onApply,
  onReset,
}: SearchFiltersProps) {
  const id = useId();

  const [category, setCategory] =
    useState(filters.category);

  const [brand, setBrand] =
    useState(filters.brand);

  const [minPrice, setMinPrice] =
    useState(
      filters.minPrice === null
        ? ""
        : String(filters.minPrice)
    );

  const [maxPrice, setMaxPrice] =
    useState(
      filters.maxPrice === null
        ? ""
        : String(filters.maxPrice)
    );

  const [minRating, setMinRating] =
    useState(filters.minRating);

  const [inStockOnly, setInStockOnly] =
    useState(filters.inStockOnly);

  const [error, setError] =
    useState("");

  function handleApply(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const minimum =
      minPrice.trim() === ""
        ? null
        : Number(minPrice);

    const maximum =
      maxPrice.trim() === ""
        ? null
        : Number(maxPrice);

    const invalidPrice = [
      minimum,
      maximum,
    ].some(
      (price) =>
        price !== null &&
        (
          !Number.isFinite(price) ||
          price < 0 ||
          price > SEARCH_CONFIG.MAX_PRICE
        )
    );

    if (invalidPrice) {
      setError("Please enter a valid price.");
      return;
    }

    if (
      minimum !== null &&
      maximum !== null &&
      minimum > maximum
    ) {
      setError(
        "Minimum price cannot exceed maximum price."
      );

      return;
    }

    setError("");

    onApply({
      category,
      brand,
      minPrice: minimum,
      maxPrice: maximum,
      minRating,
      inStockOnly,
    });
  }

  function handleReset() {
    setCategory(SEARCH_CONFIG.ALL);
    setBrand(SEARCH_CONFIG.ALL);
    setMinPrice("");
    setMaxPrice("");
    setMinRating(0);
    setInStockOnly(false);
    setError("");

    onReset();
  }

  const inputClass =
    "mt-2 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <aside className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between gap-3">

        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <SlidersHorizontal
            size={20}
            className="text-indigo-600"
            aria-hidden="true"
          />

          Filters
        </h2>

        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-semibold text-indigo-600 hover:underline"
        >
          Reset All
        </button>

      </div>

      <form
        onSubmit={handleApply}
        className="mt-6 space-y-6"
      >

        {/* Category Filter */}
        <div>
          <label
            htmlFor={`${id}-category`}
            className="text-sm font-bold text-slate-800"
          >
            Category
          </label>

          <select
            id={`${id}-category`}
            value={category}
            onChange={(event) =>
              setCategory(event.target.value)
            }
            className={inputClass}
          >
            {categories.map((option) => (
              <option
                key={option}
                value={option}
              >
                {option === SEARCH_CONFIG.ALL
                  ? "All Categories"
                  : option}
              </option>
            ))}
          </select>
        </div>

        {/* Brand Filter */}
        <div>
          <label
            htmlFor={`${id}-brand`}
            className="text-sm font-bold text-slate-800"
          >
            Brand
          </label>

          <select
            id={`${id}-brand`}
            value={brand}
            onChange={(event) =>
              setBrand(event.target.value)
            }
            className={inputClass}
          >
            {brands.map((option) => (
              <option
                key={option}
                value={option}
              >
                {option === SEARCH_CONFIG.ALL
                  ? "All Brands"
                  : option}
              </option>
            ))}
          </select>
        </div>

        {/* Price Filter */}
        <fieldset className="border-t border-slate-100 pt-5">

          <legend className="text-sm font-bold text-slate-800">
            Price Range
          </legend>

          <div className="mt-3 grid grid-cols-2 gap-3">

            <div className="min-w-0">
              <label
                htmlFor={`${id}-min-price`}
                className="text-xs text-slate-500"
              >
                Min (₹)
              </label>

              <input
                id={`${id}-min-price`}
                type="number"
                min="0"
                max={SEARCH_CONFIG.MAX_PRICE}
                step="0.01"
                placeholder="0"
                value={minPrice}
                onChange={(event) =>
                  setMinPrice(event.target.value)
                }
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor={`${id}-max-price`}
                className="text-xs text-slate-500"
              >
                Max (₹)
              </label>

              <input
                id={`${id}-max-price`}
                type="number"
                min="0"
                max={SEARCH_CONFIG.MAX_PRICE}
                step="0.01"
                placeholder="Any"
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(event.target.value)
                }
                className={inputClass}
              />
            </div>

          </div>

        </fieldset>

        {/* Rating Filter */}
        <div>
          <label
            htmlFor={`${id}-rating`}
            className="text-sm font-bold text-slate-800"
          >
            Customer Rating
          </label>

          <select
            id={`${id}-rating`}
            value={minRating}
            onChange={(event) =>
              setMinRating(
                Number(event.target.value)
              )
            }
            className={inputClass}
          >
            <option value={0}>
              All Ratings
            </option>

            <option value={3}>
              3.0 and above
            </option>

            <option value={4}>
              4.0 and above
            </option>

            <option value={4.5}>
              4.5 and above
            </option>

            <option value={5}>
              5.0 only
            </option>

            {![0, 3, 4, 4.5, 5].includes(minRating) && (
              <option value={minRating}>
                {minRating} and above
              </option>
            )}
          </select>
        </div>

        {/* Stock Filter */}
        <div className="border-t border-slate-100 pt-5">

          <label className="flex cursor-pointer items-center gap-3">

            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(event) =>
                setInStockOnly(
                  event.target.checked
                )
              }
              className="h-4 w-4 accent-indigo-600"
            />

            <span className="text-sm font-medium text-slate-700">
              In Stock Only
            </span>

          </label>

        </div>

        {/* Validation Error */}
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700"
          >
            {error}
          </p>
        )}

        {/* Apply and Reset Buttons */}
        <div className="space-y-3">

          <button
            type="submit"
            className="min-h-11 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
          >
            Apply Filters
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw
              size={16}
              aria-hidden="true"
            />

            Reset Filters
          </button>

        </div>

      </form>

    </aside>
  );
}