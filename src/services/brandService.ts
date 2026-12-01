
import "server-only";

import { findBrands } from "@/repositories/brandRepository";
import type { CatalogBrand } from "@/types/catalog";

export async function getBrands():
  Promise<CatalogBrand[]> {
  const brands = await findBrands();

  return brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    slug: brand.slug,
    productCount: brand._count.products,
  }));
}
