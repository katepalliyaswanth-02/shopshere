import {
  products,
  type Product,
} from "@/data/products";

import {
  RECOMMENDATION_CONFIG,
} from "@/config/recommendations";

import type {
  RecommendationOptions,
  RecommendationReason,
  RecommendedProduct,
} from "@/types/recommendations";

// 1. Normalize the recommendation limit.

export function normalizeRecommendationLimit(
  limit: number = RECOMMENDATION_CONFIG.DEFAULT_LIMIT
): number {
  if (!Number.isSafeInteger(limit) || limit < 0) {
    return RECOMMENDATION_CONFIG.DEFAULT_LIMIT;
  }

  return Math.min(
    limit,
    RECOMMENDATION_CONFIG.MAX_LIMIT
  );
}

// 2. Calculate price similarity between 0 and 1.

export function calculatePriceSimilarity(
  firstPrice: number,
  secondPrice: number
): number {
  if (
    !Number.isFinite(firstPrice) ||
    !Number.isFinite(secondPrice) ||
    firstPrice < 0 ||
    secondPrice < 0
  ) {
    return 0;
  }

  const highestPrice = Math.max(
    firstPrice,
    secondPrice
  );

  if (highestPrice === 0) {
    return 1;
  }

  const difference = Math.abs(
    firstPrice - secondPrice
  );

  return 1 - difference / highestPrice;
}

// 3. Calculate a recommendation score.

export function scoreRecommendation(
  currentProduct: Product,
  candidate: Product
): RecommendedProduct {
  const weights = RECOMMENDATION_CONFIG.WEIGHTS;

  const reasons: RecommendationReason[] = [];

  let score = 0;

  if (
    currentProduct.category === candidate.category
  ) {
    score += weights.CATEGORY;
    reasons.push("same-category");
  }

  if (
    currentProduct.brand === candidate.brand
  ) {
    score += weights.BRAND;
    reasons.push("same-brand");
  }

  const priceSimilarity =
    calculatePriceSimilarity(
      currentProduct.price,
      candidate.price
    );

  score += priceSimilarity * weights.PRICE;

  if (
    priceSimilarity >=
    1 - RECOMMENDATION_CONFIG.SIMILAR_PRICE_THRESHOLD
  ) {
    reasons.push("similar-price");
  }

  const rating = Number.isFinite(candidate.rating)
    ? Math.min(5, Math.max(0, candidate.rating))
    : 0;

  score += (rating / 5) * weights.RATING;

  if (
    rating >=
    RECOMMENDATION_CONFIG.HIGH_RATING_THRESHOLD
  ) {
    reasons.push("high-rating");
  }

  return {
    product: candidate,
    score: Math.round(score * 100) / 100,
    reasons,
  };
}

// 4. Generate ranked recommendations.

export function getRelatedRecommendations(
  currentProductId: number,
  options: RecommendationOptions = {},
  catalog: readonly Product[] = products
): RecommendedProduct[] {
  const currentProduct = catalog.find(
    (product) => product.id === currentProductId
  );

  if (!currentProduct) {
    return [];
  }

  const limit = normalizeRecommendationLimit(
    options.limit
  );

  if (limit === 0) {
    return [];
  }

  const inStockOnly =
    options.inStockOnly ??
    RECOMMENDATION_CONFIG.IN_STOCK_ONLY;

  const seenIds = new Set<number>([
    currentProductId,
  ]);

  const candidates = catalog.filter((product) => {
    if (seenIds.has(product.id)) {
      return false;
    }

    if (inStockOnly && !product.inStock) {
      return false;
    }

    seenIds.add(product.id);

    return true;
  });

  return candidates
    .map((candidate) =>
      scoreRecommendation(
        currentProduct,
        candidate
      )
    )
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.product.rating - a.product.rating ||
        a.product.id - b.product.id
    )
    .slice(0, limit);
}

// 5. Return only product objects for UI components.

export function getRelatedProducts(
  currentProductId: number,
  options: RecommendationOptions = {},
  catalog: readonly Product[] = products
): Product[] {
  return getRelatedRecommendations(
    currentProductId,
    options,
    catalog
  ).map((recommendation) => recommendation.product);
}
