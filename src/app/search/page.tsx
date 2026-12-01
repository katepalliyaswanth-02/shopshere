import { connection } from "next/server";
import { Suspense } from "react";

import type { Metadata } from "next";

import Header from "@/components/layout/Header";

import SearchPageContent from "@/components/search/SearchPageContent";

import SearchLoading from "./loading";

import {
  parseSearchParams,
} from "@/lib/searchParams";

import {
  getCatalogFilters, searchCatalog,
} from "@/services/catalogService";
import { convertSearchOptionsToQuery } from "@/validations/searchQueryConversion";

import type {
  SearchParamRecord,
} from "@/types/search";

export const metadata: Metadata = {
  title: "Search Products | ShopSphere",

  description:
    "Discover products, search brands and explore the ShopSphere product collection.",
};

type SearchPageProps = {
  searchParams: Promise<SearchParamRecord>;
};

async function SearchPageBody({
  searchParams,
}: SearchPageProps) {
  await connection();
  const rawParams = await searchParams;
  const filters = await getCatalogFilters();
  const categories = ["All", ...filters.categories.map(c => c.name)];
  const brands = ["All", ...filters.brands.map(b => b.name)];
  const rawPage = Number(rawParams.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 10000 ? rawPage : 1;

  const options =
    parseSearchParams(rawParams, categories, brands);

  const data = await searchCatalog(convertSearchOptionsToQuery({ ...options, page, limit: 12 }));
  const result = { products: data.items, totalResults: data.pagination.totalResults, query: options.query };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">

      <Header
        initialSearchQuery={options.query}
      />

      <SearchPageContent
        options={options}
        result={result}
        categories={categories}
        brands={brands}
        pagination={data.pagination}
      />

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center">

          <p className="text-sm font-semibold text-slate-600">
            ShopSphere
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Your everyday online shopping destination.
          </p>

        </div>
      </footer>

    </div>
  );
}

export default function SearchPage({
  searchParams,
}: SearchPageProps) {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchPageBody
        searchParams={searchParams}
      />
    </Suspense>
  );
}