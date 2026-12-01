import { connection } from "next/server";

import { getProductById } from "@/services/productService";

import {
  parseCatalogProductId,
} from "@/validations/productValidation";

import {
  apiSuccess,
  apiError,
  handleApiError,
} from "@/lib/apiResponse";

// ==========================================
// 1. DYNAMIC ROUTE CONTEXT
// ==========================================

type ProductRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

// ==========================================
// 2. GET INDIVIDUAL PRODUCT
// ==========================================

export async function GET(
  _request: Request,
  context: ProductRouteContext,
) {
  await connection();

  try {
    // Retrieve the dynamic product ID

    const { id } = await context.params;

    // Validate the product ID

    const validation =
      parseCatalogProductId(id);

    if (!validation.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid product ID.",
        validation.issues,
      );
    }

    // Retrieve the product from PostgreSQL

    const product = await getProductById(
      validation.data,
    );

    // Handle nonexistent or inactive products

    if (!product) {
      return apiError(
        "NOT_FOUND",
        "Product not found.",
      );
    }

    // Return the successful response

    return apiSuccess(product);
  } catch (error: unknown) {
    return handleApiError(
      "GET /api/products/[id]",
      error,
    );
  }
}
