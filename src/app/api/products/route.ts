
import { connection } from "next/server";

import { getProducts } from "@/services/productService";

import {
  parseProductQuery,
} from "@/validations/productValidation";

import {
  apiSuccess,
  apiError,
  handleApiError,
} from "@/lib/apiResponse";

export async function GET(
  request: Request,
) {
  await connection();

  try {
    const url = new URL(request.url);

    const validation = parseProductQuery(
      url.searchParams,
    );

    if (!validation.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Invalid product query parameters.",
        validation.issues,
      );
    }

    const products = await getProducts(
      validation.data,
    );

    return apiSuccess(products);
  } catch (error: unknown) {
    return handleApiError(
      "GET /api/products",
      error,
    );
  }
}
