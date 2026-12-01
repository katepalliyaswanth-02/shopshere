
import "server-only";

import { z } from "zod";

import {
  findProducts,
  findProductById,
  type ProductRecord,
  type DetailedProductRecord,
} from "@/repositories/productRepository";

import type {
  CatalogQuery,
  CatalogProduct,
  CatalogDetailedProduct,
  CatalogProductPage,
} from "@/types/catalog";

import type { PaginationMeta } from "@/types/api";

// ==========================================
// 1. VALIDATE STORED PRODUCT DETAIL CONTENT
// ==========================================

const specificationSchema = z.object({
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
});

const detailContentSchema = z.object({
  highlights: z.array(
    z.string().trim().min(1),
  ),

  specifications: z.array(
    specificationSchema,
  ),
});

// ==========================================
// 2. MAP DATABASE PRODUCT TO PUBLIC PRODUCT
// ==========================================

function mapProduct(
  record: ProductRecord,
): CatalogProduct {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    sku: record.sku,

    brand: record.brand.name,
    category: record.category.name,

    price: record.price.toNumber(),
    originalPrice: record.originalPrice.toNumber(),

    rating: record.rating,
    reviewCount: record.reviewCount,
    image: record.image,

    inStock: record.stockQuantity > 0,
  };
}

// ==========================================
// 3. MAP DETAILED PRODUCT
// ==========================================

function mapDetailedProduct(
  record: DetailedProductRecord,
): CatalogDetailedProduct {
  const product = mapProduct(record);

  const parsedContent = detailContentSchema.safeParse(
    record.details?.content,
  );

  if (record.details && !parsedContent.success) {
    console.warn(
      `Invalid stored product details for product ${record.id}`,
    );
  }

  const highlights = parsedContent.success
    ? parsedContent.data.highlights
    : [];

  const specifications = parsedContent.success
    ? parsedContent.data.specifications
    : [];

  const description =
    record.details?.description.trim() ||
    `${product.name} by ${product.brand}.`;

  const reservedLabels = new Set([
    "brand",
    "category",
    "product id",
  ]);

  const additionalSpecifications =
    specifications.filter(
      (specification) =>
        !reservedLabels.has(
          specification.label.toLowerCase(),
        ),
    );

  return {
    ...product,

    description,

    highlights,

    images: [
      {
        src: product.image,
        alt: product.name,
      },
    ],

    specifications: [
      {
        label: "Brand",
        value: product.brand,
      },
      {
        label: "Category",
        value: product.category,
      },
      {
        label: "Product ID",
        value: String(product.id),
      },
      ...additionalSpecifications,
    ],
  };
}

// ==========================================
// 4. BUILD PAGINATION METADATA
// ==========================================

function createPagination(
  page: number,
  limit: number,
  totalResults: number,
): PaginationMeta {
  const totalPages = Math.ceil(
    totalResults / limit,
  );

  return {
    page,
    limit,
    totalResults,
    totalPages,

    hasNextPage: page < totalPages,

    hasPreviousPage:
      totalPages > 0 && page > 1,
  };
}

// ==========================================
// 5. RETRIEVE PRODUCT CATALOG
// ==========================================

export async function getProducts(
  query: CatalogQuery,
): Promise<CatalogProductPage> {
  const result = await findProducts(query);

  return {
    items: result.products.map(mapProduct),

    query: query.q,

    pagination: createPagination(
      query.page,
      query.limit,
      result.totalResults,
    ),
  };
}

// ==========================================
// 6. RETRIEVE INDIVIDUAL PRODUCT
// ==========================================

export async function getProductById(
  id: number,
): Promise<CatalogDetailedProduct | null> {
  const record = await findProductById(id);

  if (!record) {
    return null;
  }

  return mapDetailedProduct(record);
}
