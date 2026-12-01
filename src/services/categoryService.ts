
import "server-only";

import { findCategories } from "@/repositories/categoryRepository";
import type { CatalogCategory } from "@/types/catalog";

export async function getCategories():
  Promise<CatalogCategory[]> {
  const categories = await findCategories();

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    productCount: category._count.products,
  }));
}
