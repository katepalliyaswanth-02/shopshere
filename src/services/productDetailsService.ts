import "server-only";

import { cache } from "react";

import { getCatalogProduct } from "@/services/catalogService";
import { parseCatalogProductId } from "@/validations/productValidation";

import type { CatalogDetailedProduct } from "@/types/catalog";

/**
 * Retrieves detailed product information from the database.
 *
 * Invalid or unavailable products return null.
 * Database errors are allowed to propagate to the error boundary.
 *
 * React cache deduplicates matching calls within a server
 * rendering context without permanently caching product data.
 */
export const getDatabaseProductDetails = cache(
  async (
    rawProductId: string
  ): Promise<CatalogDetailedProduct | null> => {
    const validation = parseCatalogProductId(rawProductId);

    if (!validation.success) {
      return null;
    }

    return getCatalogProduct(validation.data);
  }
);

