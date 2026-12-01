"use client";

import { useId } from "react";

import { ArrowDownUp } from "lucide-react";

import {
  SEARCH_SORT_OPTIONS,
} from "@/config/search";

import type {
  SearchSortOption,
} from "@/types/search";

type SearchSortProps = {
  value: SearchSortOption;
  onChange: (value: SearchSortOption) => void;
};

export default function SearchSort({
  value,
  onChange,
}: SearchSortProps) {
  const selectId = useId();

  return (
    <div className="flex flex-wrap items-center gap-2">

      <ArrowDownUp
        size={18}
        className="text-slate-500"
        aria-hidden="true"
      />

      <label
        htmlFor={selectId}
        className="text-sm font-semibold text-slate-600"
      >
        Sort by:
      </label>

      <select
        id={selectId}
        value={value}
        onChange={(event) => {
          const selected =
            SEARCH_SORT_OPTIONS.find(
              (option) =>
                option.value === event.target.value
            );

          if (selected) {
            onChange(selected.value);
          }
        }}
        className="min-h-11 max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      >
        {SEARCH_SORT_OPTIONS.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

    </div>
  );
}