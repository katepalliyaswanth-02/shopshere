import {
  products,
  type Product,
} from "@/data/products";

import { productDetails } from "@/data/productDetails";

import {
  DEFAULT_SEARCH_OPTIONS,
  SEARCH_CONFIG,
} from "@/config/search";

import type {
  SearchOptions,
  SearchResult,
} from "@/types/search";

// --------------------------------------------------
// 1. Normalize search text
// --------------------------------------------------

export function normalizeSearchText(
  value: string
): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// --------------------------------------------------
// 2. Sanitize search query
// --------------------------------------------------

export function sanitizeSearchQuery(
  value: string
): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, SEARCH_CONFIG.MAX_QUERY_LENGTH)
    .trim();
}

// --------------------------------------------------
// 3. Split query into individual words
// --------------------------------------------------

export function tokenizeSearchQuery(
  query: string
): string[] {
  const normalized = normalizeSearchText(query);

  if (!normalized) {
    return [];
  }

  return [...new Set(normalized.split(" "))];
}

// --------------------------------------------------
// 4. Generate searchable product text
// --------------------------------------------------

export function getProductSearchText(
  product: Product
): string {
  const details = productDetails[product.id];

  return normalizeSearchText(
    [
      product.name,
      product.brand,
      product.category,
      details?.description ?? "",
      ...(details?.highlights ?? []),
      ...(details?.specifications ?? []).map(
        (specification) =>
          `${specification.label} ${specification.value}`
      ),
    ].join(" ")
  );
}

// --------------------------------------------------
// 5. Calculate search relevance
// --------------------------------------------------

export function calculateSearchRelevance(
  product: Product,
  query: string
): number {
  const normalizedQuery =
    normalizeSearchText(query);

  if (!normalizedQuery) {
    return 0;
  }

  const tokens =
    tokenizeSearchQuery(normalizedQuery);

  const name =
    normalizeSearchText(product.name);

  const brand =
    normalizeSearchText(product.brand);

  const category =
    normalizeSearchText(product.category);

  const searchableText =
    getProductSearchText(product);

  // Every search word must match.
  const matchesAllTokens = tokens.every(
    (token) => searchableText.includes(token)
  );

  if (!matchesAllTokens) {
    return 0;
  }

  let score = 0;

  if (name === normalizedQuery) {
    score += 100;
  }

  if (name.startsWith(normalizedQuery)) {
    score += 40;
  }

  if (name.includes(normalizedQuery)) {
    score += 25;
  }

  if (brand === normalizedQuery) {
    score += 20;
  }

  if (category === normalizedQuery) {
    score += 15;
  }

  for (const token of tokens) {
    if (name.includes(token)) {
      score += 10;
    }

    if (brand.includes(token)) {
      score += 6;
    }

    if (category.includes(token)) {
      score += 4;
    }

    if (searchableText.includes(token)) {
      score += 1;
    }
  }

  return score;
}

// --------------------------------------------------
// 6. Get available categories
// --------------------------------------------------

export function getSearchCategories(
  catalog: readonly Product[] = products
): string[] {
  return [
    SEARCH_CONFIG.ALL,
    ...new Set(
      catalog.map((product) => product.category)
    ),
  ];
}

// --------------------------------------------------
// 7. Get available brands
// --------------------------------------------------

export function getSearchBrands(
  catalog: readonly Product[] = products
): string[] {
  const brands = [
    ...new Set(
      catalog.map((product) => product.brand)
    ),
  ];

  return [
    SEARCH_CONFIG.ALL,
    ...brands.sort((a, b) => a.localeCompare(b)),
  ];
}

// --------------------------------------------------
// 8. Filter and sort products
// --------------------------------------------------

export function searchProducts(
  options: SearchOptions = DEFAULT_SEARCH_OPTIONS,
  catalog: readonly Product[] = products
): SearchResult {
  const query =
    sanitizeSearchQuery(options.query);

  const tokens =
    tokenizeSearchQuery(query);

  const matchedProducts = catalog
    .map((product, index) => ({
      product,
      index,
      score: calculateSearchRelevance(
        product,
        query
      ),
    }))
    .filter(({ product, score }) => {
      // Keyword matching
      if (tokens.length > 0 && score === 0) {
        return false;
      }

      // Category filter
      if (
        options.category !== SEARCH_CONFIG.ALL &&
        product.category !== options.category
      ) {
        return false;
      }

      // Brand filter
      if (
        options.brand !== SEARCH_CONFIG.ALL &&
        product.brand !== options.brand
      ) {
        return false;
      }

      // Minimum price filter
      if (
        options.minPrice !== null &&
        product.price < options.minPrice
      ) {
        return false;
      }

      // Maximum price filter
      if (
        options.maxPrice !== null &&
        product.price > options.maxPrice
      ) {
        return false;
      }

      // Minimum rating filter
      if (product.rating < options.minRating) {
        return false;
      }

      // Stock availability filter
      if (
        options.inStockOnly &&
        !product.inStock
      ) {
        return false;
      }

      return true;
    });

  matchedProducts.sort((a, b) => {
    let difference = 0;

    switch (options.sort) {
      case "price-low":
        difference =
          a.product.price - b.product.price;
        break;

      case "price-high":
        difference =
          b.product.price - a.product.price;
        break;

      case "rating-high":
        difference =
          b.product.rating - a.product.rating;
        break;

      case "rating-low":
        difference =
          a.product.rating - b.product.rating;
        break;

      case "name-asc":
        difference =
          a.product.name.localeCompare(
            b.product.name
          );
        break;

      case "name-desc":
        difference =
          b.product.name.localeCompare(
            a.product.name
          );
        break;

      case "relevance":
      default:
        difference = b.score - a.score;
        break;
    }

    // Preserve original order when values are equal.
    return difference || a.index - b.index;
  });

  const resultProducts = matchedProducts.map(
    ({ product }) => product
  );

  return {
    products: resultProducts,
    totalResults: resultProducts.length,
    query,
  };
}

// --------------------------------------------------
// 9. Live search suggestions
// --------------------------------------------------

export function getSearchSuggestions(
  query: string
): Product[] {
  const sanitizedQuery =
    sanitizeSearchQuery(query);

  if (
    sanitizedQuery.length <
    SEARCH_CONFIG.MIN_SUGGESTION_LENGTH
  ) {
    return [];
  }

  const result = searchProducts({
    ...DEFAULT_SEARCH_OPTIONS,
    query: sanitizedQuery,
  });

  return result.products.slice(
    0,
    SEARCH_CONFIG.MAX_SUGGESTIONS
  );
}