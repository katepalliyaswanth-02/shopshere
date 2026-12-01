import type { Metadata } from "next";
import type { CatalogDetailedProduct } from "@/types/catalog";

const MAX_DESCRIPTION_LENGTH = 160;

/**
 * Normalizes whitespace and limits the metadata description.
 */
function normalizeDescription(description: string): string {
  const normalized = description.trim().replace(/\s+/g, " ");

  if (normalized.length <= MAX_DESCRIPTION_LENGTH) {
    return normalized;
  }

  return normalized
    .slice(0, MAX_DESCRIPTION_LENGTH - 3)
    .trimEnd() + "...";
}

/**
 * Builds metadata using live product information.
 */
export function buildProductMetadata(
  product: CatalogDetailedProduct
): Metadata {
  const title = `${product.name} | ShopSphere`;

  const description = normalizeDescription(
    product.description ||
      `Discover ${product.name} by ${product.brand} on ShopSphere.`
  );

  return {
    title: {
      absolute: title,
    },
    description,

    openGraph: {
      title,
      description,
      type: "website",
    },

    twitter: {
      card: "summary",
      title,
      description,
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

/**
 * Builds metadata for invalid or unavailable products.
 */
export function buildProductNotFoundMetadata(): Metadata {
  return {
    title: {
      absolute: "Product Not Found | ShopSphere",
    },

    description:
      "The requested product is unavailable or could not be found.",

    robots: {
      index: false,
      follow: true,
    },
  };
}
