import { z } from "zod";

import type { ApiValidationIssue } from "@/types/api";
import type { CatalogQuery } from "@/types/catalog";

// ==========================================
// 1. CATALOG API CONFIGURATION
// ==========================================

export const CATALOG_API_CONFIG = {
  MAX_QUERY_LENGTH: 100,
  MAX_FILTER_LENGTH: 120,
  MAX_PRICE: 10_000_000,
  MAX_PAGE: 10_000,
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_LIMIT: 100,
  MAX_PRODUCT_ID: 2_147_483_647,
} as const;

// ==========================================
// 2. PRICE VALIDATION
// ==========================================

const priceSchema = z
  .string()
  .regex(
    /^\d+(?:\.\d{1,2})?$/,
    "Price must be a valid non-negative number with up to two decimal places.",
  )
  .transform((value) => Number(value))
  .pipe(
    z
      .number()
      .finite()
      .min(0)
      .max(CATALOG_API_CONFIG.MAX_PRICE),
  );

// ==========================================
// 3. POSITIVE INTEGER VALIDATION
// ==========================================

function positiveIntegerSchema(max: number) {
  return z
    .string()
    .regex(
      /^[1-9]\d*$/,
      "Value must be a positive integer.",
    )
    .transform((value) => Number(value))
    .pipe(
      z
        .number()
        .finite()
        .int()
        .min(1)
        .max(max),
    );
}

// ==========================================
// 4. CATEGORY AND BRAND VALIDATION
// ==========================================

const catalogFilterSchema = z
  .string()
  .trim()
  .max(CATALOG_API_CONFIG.MAX_FILTER_LENGTH)
  .transform((value) => {
    if (
      value === "" ||
      value.toLowerCase() === "all"
    ) {
      return undefined;
    }

    return value;
  })
  .optional();

// ==========================================
// 5. RATING VALIDATION
// ==========================================

const ratingSchema = z
  .string()
  .regex(
    /^\d+(?:\.\d+)?$/,
    "Rating must be a valid number.",
  )
  .transform((value) => Number(value))
  .pipe(
    z
      .number()
      .finite()
      .min(0)
      .max(5),
  );

// ==========================================
// 6. PRODUCT QUERY VALIDATION
// ==========================================

const productQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .max(CATALOG_API_CONFIG.MAX_QUERY_LENGTH)
      .transform((value) =>
        value.replace(/\s+/g, " "),
      ),

    category: catalogFilterSchema,

    brand: catalogFilterSchema,

    minPrice: priceSchema.optional(),

    maxPrice: priceSchema.optional(),

    rating: ratingSchema,

    inStock: z
      .enum(["true", "false"])
      .transform((value) => value === "true"),

    sort: z.enum([
      "relevance",
      "price-low",
      "price-high",
      "rating-high",
      "rating-low",
      "name-asc",
      "name-desc",
    ]),

    page: positiveIntegerSchema(
      CATALOG_API_CONFIG.MAX_PAGE,
    ),

    limit: positiveIntegerSchema(
      CATALOG_API_CONFIG.MAX_LIMIT,
    ),
  })
  .strict()
  .superRefine((data, context) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["maxPrice"],
        message:
          "Maximum price must be greater than or equal to minimum price.",
      });
    }
  });

// ==========================================
// 7. PRODUCT ID VALIDATION
// ==========================================

const productIdSchema = positiveIntegerSchema(
  CATALOG_API_CONFIG.MAX_PRODUCT_ID,
);

// ==========================================
// 8. VALIDATION RESULT TYPE
// ==========================================

export type ValidationResult<T> =
  | {
      readonly success: true;
      readonly data: T;
    }
  | {
      readonly success: false;
      readonly issues: readonly ApiValidationIssue[];
    };

// ==========================================
// 9. FORMAT ZOD VALIDATION ERRORS
// ==========================================

function formatZodIssues(
  error: z.ZodError,
): ApiValidationIssue[] {
  return error.issues.flatMap(
    (issue): ApiValidationIssue[] => {
      if (
        issue.code ===
        z.ZodIssueCode.unrecognized_keys
      ) {
        return issue.keys.map((key) => ({
          field: key,
          message: "Unsupported query parameter.",
        }));
      }

      return [
        {
          field: issue.path.join(".") || "query",
          message: issue.message,
        },
      ];
    },
  );
}

// ==========================================
// 10. DEFAULT QUERY INPUT VALUES
// ==========================================

// Defaults are supplied BEFORE validation.
// Every default passes through the same
// transformation as a user-provided value.

const DEFAULT_QUERY_INPUT = {
  q: "",
  rating: "0",
  inStock: "false",
  sort: "relevance",
  page: String(CATALOG_API_CONFIG.DEFAULT_PAGE),
  limit: String(CATALOG_API_CONFIG.DEFAULT_LIMIT),
} as const;

// ==========================================
// 11. PARSE PRODUCT QUERY PARAMETERS
// ==========================================

export function parseProductQuery(
  searchParams: URLSearchParams,
): ValidationResult<CatalogQuery> {
  const values: Record<string, string> =
    Object.create(null);

  const duplicateIssues: ApiValidationIssue[] = [];

  // Read user-provided query parameters.

  for (const [key, value] of searchParams) {
    if (
      Object.prototype.hasOwnProperty.call(
        values,
        key,
      )
    ) {
      duplicateIssues.push({
        field: key,
        message:
          "Duplicate query parameters are not allowed.",
      });

      continue;
    }

    values[key] = value;
  }

  // Reject duplicate parameters.

  if (duplicateIssues.length > 0) {
    return {
      success: false,
      issues: duplicateIssues,
    };
  }

  // Merge defaults with user-provided values.
  // User-provided values override defaults.

  const input = {
    ...DEFAULT_QUERY_INPUT,
    ...values,
  };

  // Validate and transform ALL input values.

  const result = productQuerySchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      issues: formatZodIssues(result.error),
    };
  }

  // Return correctly typed runtime values.

  return {
    success: true,
    data: result.data,
  };
}

// ==========================================
// 12. PARSE INDIVIDUAL PRODUCT ID
// ==========================================

export function parseCatalogProductId(
  value: string,
): ValidationResult<number> {
  const result = productIdSchema.safeParse(value);

  if (!result.success) {
    return {
      success: false,
      issues: result.error.issues.map((issue) => ({
        field: "id",
        message: issue.message,
      })),
    };
  }

  return {
    success: true,
    data: result.data,
  };
}
