import { calculateRelevanceScore, type RelevanceScoreResult } from "./relevanceScoring";
import type { SearchableProductFields } from "./tokenMatching";
export interface RelevanceCandidate { readonly id: number; readonly fields: SearchableProductFields }
export interface RankedProduct<T extends RelevanceCandidate> { readonly product: T; readonly relevance: RelevanceScoreResult }
export function compareRankedProducts<T extends RelevanceCandidate>(a: RankedProduct<T>, b: RankedProduct<T>): number {
  return b.relevance.score - a.relevance.score || a.product.id - b.product.id;
}
export function rankProductsByRelevance<T extends RelevanceCandidate>(products: readonly T[], query: string): RankedProduct<T>[] {
  return products.map(product => ({ product, relevance: calculateRelevanceScore(product.fields, query) }))
    .filter(item => item.relevance.eligible).sort(compareRankedProducts);
}
