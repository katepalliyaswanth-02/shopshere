"use client";

import {
  useId,
  useEffect,
  useState,
} from "react";

import type {
  FormEvent,
  KeyboardEvent,
} from "react";

import Image from "next/image";
import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  Search,
  X,
  ArrowUpRight,
} from "lucide-react";

import { SEARCH_CONFIG } from "@/config/search";

import {
  sanitizeSearchQuery,
} from "@/lib/productSearch";

import {
  buildKeywordSearchUrl,
} from "@/lib/searchParams";

import {
  formatCurrency,
} from "@/lib/formatCurrency";

import type { CatalogProduct } from "@/types/catalog";

type SearchBarProps = {
  initialQuery?: string;
};

export default function SearchBar({
  initialQuery = "",
}: SearchBarProps) {
  const router = useRouter();

  const inputId = useId();
  const suggestionId = useId();

  const [query, setQuery] =
    useState(initialQuery);

  const [isOpen, setIsOpen] =
    useState(false);

  const [response, setResponse] = useState<{ query: string; items: readonly CatalogProduct[]; failed: boolean } | null>(null);
  const keyword = sanitizeSearchQuery(query);
  const suggestions = response?.query === keyword ? response.items : [];
  const loading = Boolean(keyword && response?.query !== keyword);
  useEffect(() => {
    if (!isOpen || !keyword) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: keyword, limit: String(SEARCH_CONFIG.MAX_SUGGESTIONS) });
        const res = await fetch(`/api/products?${params}`, { signal: controller.signal, cache: "no-store" });
        const body = await res.json();
        if (!res.ok || !body.success) throw new Error("Suggestions unavailable");
        if (!controller.signal.aborted) setResponse({ query: keyword, items: body.data.items, failed: false });
      } catch {
        if (!controller.signal.aborted) setResponse({ query: keyword, items: [], failed: true });
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [keyword, isOpen]);

  const showSuggestions =
    isOpen && query.trim().length > 0;

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const sanitized =
      sanitizeSearchQuery(query);

    setQuery(sanitized);
    setIsOpen(false);

    router.push(
      buildKeywordSearchUrl(sanitized)
    );
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLDivElement>
  ) {
    if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div
      className="relative w-full min-w-0"
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setIsOpen(false);
        }
      }}
    >
      <form
        action="/search"
        method="get"
        role="search"
        onSubmit={handleSubmit}
        className="flex min-h-12 w-full items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100"
      >
        <label
          htmlFor={inputId}
          className="sr-only"
        >
          Search products
        </label>

        <Search
          size={20}
          className="ml-3 shrink-0 text-slate-400"
          aria-hidden="true"
        />

        <input
          id={inputId}
          name="q"
          type="search"
          value={query}
          maxLength={SEARCH_CONFIG.MAX_QUERY_LENGTH}
          autoComplete="off"
          placeholder="Search products, brands..."
          aria-controls={
            showSuggestions
              ? suggestionId
              : undefined
          }
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none [&::-webkit-search-cancel-button]:hidden"
        />

        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
            }}
            className="flex h-10 w-9 shrink-0 items-center justify-center text-slate-400 hover:text-slate-700"
          >
            <X size={17} aria-hidden="true" />
          </button>
        )}

        <button
          type="submit"
          className="m-1 shrink-0 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 sm:px-5"
        >
          Search
        </button>
      </form>

      {showSuggestions && (
        <div
          id={suggestionId}
          className="absolute left-0 right-0 top-full z-[60] mt-2 max-h-[420px] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          <p className="border-b border-slate-100 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Product Suggestions
          </p>

          <p
            role="status"
            className="sr-only"
          >
            {suggestions.length} suggestions available
          </p>

          {suggestions.length > 0 ? (
            <ul>
              {suggestions.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/products/${product.id}`}
                    onClick={() => setIsOpen(false)}
                    className="flex min-w-0 items-center gap-3 border-b border-slate-100 px-3 py-3 hover:bg-indigo-50 focus-visible:bg-indigo-50"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      <Image
                        src={product.image}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-contain p-1"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {product.brand}
                      </p>

                      <p className="mt-1 text-xs font-bold text-indigo-600">
                        {formatCurrency(product.price)}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-5 text-sm text-slate-500">
              {loading ? "Loading suggestions..." : response?.failed ? "Suggestions unavailable. Submit to search." : "No matching product suggestions."}
            </p>
          )}

          <Link
            href={buildKeywordSearchUrl(query)}
            onClick={() => setIsOpen(false)}
            className="block px-4 py-4 text-center text-sm font-bold text-indigo-600 hover:bg-indigo-50"
          >
            View all search results
          </Link>
        </div>
      )}
    </div>
  );
}