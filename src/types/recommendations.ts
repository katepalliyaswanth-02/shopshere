import type { Product } from "@/data/products";

export type RecommendationReason =
  | "same-category"
  | "same-brand"
  | "similar-price"
  | "high-rating";

export type RecommendationOptions = {
  readonly limit?: number;
  readonly inStockOnly?: boolean;
};

export type RecommendedProduct = {
  readonly product: Product;
  readonly score: number;
  readonly reasons: readonly RecommendationReason[];
};
