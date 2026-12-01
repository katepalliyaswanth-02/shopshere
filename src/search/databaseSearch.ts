import { z } from "zod";
import { calculateRelevanceScore } from "./relevanceScoring";
import type { CatalogQuery } from "../types/catalog";

const contentSchema = z.object({
  highlights: z.array(z.string().trim().min(1)),
  specifications: z.array(z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) })),
});
interface Candidate {
  id: number; name: string; sku: string;
  brand: { name: string }; category: { name: string };
  details: { description: string; content: unknown } | null;
}
export function selectSearchPage<T extends Candidate>(records: readonly T[], query: CatalogQuery) {
  const matched = records.map(product => {
    const content = contentSchema.safeParse(product.details?.content);
    const specifications = content.success ? content.data.specifications
      .filter(s => !["brand", "category", "product id"].includes(s.label.toLowerCase()))
      .flatMap(s => [s.label, s.value]) : [];
    const relevance = calculateRelevanceScore({
      name: product.name, sku: product.sku, brand: product.brand.name, category: product.category.name,
      description: product.details?.description ?? "", highlights: content.success ? content.data.highlights : [], specifications,
    }, query.q);
    return { product, relevance };
  }).filter(x => x.relevance.eligible);
  if (query.sort === "relevance") matched.sort((a,b) => b.relevance.score - a.relevance.score || a.product.id - b.product.id);
  const skip = (query.page - 1) * query.limit;
  return { products: matched.slice(skip, skip + query.limit).map(x => x.product), totalResults: matched.length };
}
