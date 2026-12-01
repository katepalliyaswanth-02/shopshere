import { SEARCH_RELEVANCE_CONFIG, SEARCH_RELEVANCE_FIELDS, type SearchRelevanceField } from "../config/searchRelevanceConfig";
import { getNameMatchBonus, isExactKeywordMatch } from "./keywordMatching";
import { analyzeSearchTokenMatches, type SearchableProductFields } from "./tokenMatching";

export function calculateMatchBonuses(fields: SearchableProductFields, query: string): number {
  const value = (field: SearchRelevanceField) => {
    const item = fields[field];
    return typeof item === "string" ? item : "";
  };
  const b = SEARCH_RELEVANCE_CONFIG.MATCH_BONUSES;
  return getNameMatchBonus(value("name"), query)
    + (isExactKeywordMatch(value("sku"), query) ? b.EXACT_SKU : 0)
    + (isExactKeywordMatch(value("brand"), query) ? b.EXACT_BRAND : 0)
    + (isExactKeywordMatch(value("category"), query) ? b.EXACT_CATEGORY : 0);
}

export function calculateRelevanceScore(fields: SearchableProductFields, query: string) {
  const analysis = analyzeSearchTokenMatches(fields, query);
  const fieldScores: Record<SearchRelevanceField, number> = {
    name: 0, sku: 0, brand: 0, category: 0, description: 0, highlights: 0, specifications: 0,
  };
  if (analysis.eligible) {
    for (const detail of analysis.details) {
      for (const field of detail.matchedFields) {
        fieldScores[field] += SEARCH_RELEVANCE_CONFIG.FIELD_WEIGHTS[field];
      }
    }
  }
  const tokenScore = SEARCH_RELEVANCE_FIELDS.reduce((sum, field) => sum + fieldScores[field], 0);
  const bonusScore = analysis.eligible ? calculateMatchBonuses(fields, analysis.normalizedQuery) : 0;
  return { eligible: analysis.eligible, score: tokenScore + bonusScore, tokenScore, bonusScore, fieldScores,
    matchedTokens: analysis.matchedTokens, unmatchedTokens: analysis.unmatchedTokens };
}
export type RelevanceScoreResult = ReturnType<typeof calculateRelevanceScore>;
