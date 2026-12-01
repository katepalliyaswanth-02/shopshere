import type {
  SearchOptions,
  SearchSortOption,
} from "@/types/search";

export const SEARCH_CONFIG = {
  MAX_QUERY_LENGTH: 100,
  MAX_SUGGESTIONS: 5,
  MIN_SUGGESTION_LENGTH: 1,
  MAX_PRICE: 10000000,
  MIN_RATING: 0,
  MAX_RATING: 5,
  ALL: "All",
} as const;

export const SEARCH_SORT_OPTIONS: readonly {
  value: SearchSortOption;
  label: string;
}[] = [
  {
    value: "relevance",
    label: "Relevance",
  },
  {
    value: "price-low",
    label: "Price: Low to High",
  },
  {
    value: "price-high",
    label: "Price: High to Low",
  },
  {
    value: "rating-high",
    label: "Rating: High to Low",
  },
  {
    value: "rating-low",
    label: "Rating: Low to High",
  },
  {
    value: "name-asc",
    label: "Name: A to Z",
  },
  {
    value: "name-desc",
    label: "Name: Z to A",
  },
];

export const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  query: "",
  category: SEARCH_CONFIG.ALL,
  brand: SEARCH_CONFIG.ALL,
  minPrice: null,
  maxPrice: null,
  minRating: 0,
  inStockOnly: false,
  sort: "relevance",
};
