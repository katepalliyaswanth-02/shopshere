
import "server-only";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { selectSearchPage } from "../search/databaseSearch";
import type { CatalogQuery } from "@/types/catalog";

// ==========================================
// 1. REUSABLE PRODUCT FIELD SELECTION
// ==========================================

const productSelect = {
  id: true,
  name: true,
  slug: true,
  sku: true,
  price: true,
  originalPrice: true,
  rating: true,
  reviewCount: true,
  image: true,
  stockQuantity: true,

  category: {
    select: {
      name: true,
    },
  },

  brand: {
    select: {
      name: true,
    },
  },
} satisfies Prisma.ProductSelect;

const detailedProductSelect = {
  ...productSelect,

  details: {
    select: {
      description: true,
      content: true,
    },
  },
} satisfies Prisma.ProductSelect;

// ==========================================
// 2. DATABASE RESULT TYPES
// ==========================================

export type ProductRecord =
  Prisma.ProductGetPayload<{
    select: typeof productSelect;
  }>;

export type DetailedProductRecord =
  Prisma.ProductGetPayload<{
    select: typeof detailedProductSelect;
  }>;

// ==========================================
// 4. BUILD PRODUCT FILTERS
// ==========================================

function buildProductWhere(
  query: CatalogQuery,
): Prisma.ProductWhereInput {
  const conditions: Prisma.ProductWhereInput[] = [
    {
      isActive: true,
    },
  ];

  // Category filtering

  if (query.category) {
    conditions.push({
      category: {
        OR: [
          {
            name: {
              equals: query.category,
              mode: "insensitive",
            },
          },
          {
            slug: {
              equals: query.category,
              mode: "insensitive",
            },
          },
        ],
      },
    });
  }

  // Brand filtering

  if (query.brand) {
    conditions.push({
      brand: {
        OR: [
          {
            name: {
              equals: query.brand,
              mode: "insensitive",
            },
          },
          {
            slug: {
              equals: query.brand,
              mode: "insensitive",
            },
          },
        ],
      },
    });
  }

  // Price range filtering

  if (
    query.minPrice !== undefined ||
    query.maxPrice !== undefined
  ) {
    const price: Prisma.DecimalFilter = {};

    if (query.minPrice !== undefined) {
      price.gte = new Prisma.Decimal(query.minPrice);
    }

    if (query.maxPrice !== undefined) {
      price.lte = new Prisma.Decimal(query.maxPrice);
    }

    conditions.push({
      price,
    });
  }

  // Minimum rating filtering

  if (query.rating > 0) {
    conditions.push({
      rating: {
        gte: query.rating,
      },
    });
  }

  // Stock availability filtering

  if (query.inStock) {
    conditions.push({
      stockQuantity: {
        gt: 0,
      },
    });
  }

  return {
    AND: conditions,
  };
}

// ==========================================
// 5. BUILD PRODUCT SORTING
// ==========================================

function buildProductOrderBy(
  sort: CatalogQuery["sort"],
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price-low":
      return [
        { price: "asc" },
        { id: "asc" },
      ];

    case "price-high":
      return [
        { price: "desc" },
        { id: "asc" },
      ];

    case "rating-high":
      return [
        { rating: "desc" },
        { id: "asc" },
      ];

    case "rating-low":
      return [
        { rating: "asc" },
        { id: "asc" },
      ];

    case "name-asc":
      return [
        { name: "asc" },
        { id: "asc" },
      ];

    case "name-desc":
      return [
        { name: "desc" },
        { id: "asc" },
      ];

    case "relevance":
    default:
      return [
        { id: "asc" },
      ];
  }
}

// ==========================================
// 6. FIND PRODUCTS WITH PAGINATION
// ==========================================

export async function findProducts(
  query: CatalogQuery,
) {
  const where = buildProductWhere(query);

  const orderBy = buildProductOrderBy(query.sort);

  const skip = (query.page - 1) * query.limit;

  if (query.q.trim()) {
    const candidates = await prisma.product.findMany({
      where, select: detailedProductSelect, orderBy,
    });
    return selectSearchPage(candidates, query);
  }

  const [totalResults, products] =
    await prisma.$transaction(
      [
        prisma.product.count({
          where,
        }),

        prisma.product.findMany({
          where,
          select: productSelect,
          orderBy,
          skip,
          take: query.limit,
        }),
      ],
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.RepeatableRead,
      },
    );

  return {
    products,
    totalResults,
  };
}

// ==========================================
// 7. FIND ONE ACTIVE PRODUCT
// ==========================================

export async function findProductById(
  id: number,
): Promise<DetailedProductRecord | null> {
  return prisma.product.findFirst({
    where: {
      id,
      isActive: true,
    },
    select: detailedProductSelect,
  });
}
