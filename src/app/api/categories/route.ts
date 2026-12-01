
import { connection } from "next/server";

import {
  getCategories,
} from "@/services/categoryService";

import {
  apiSuccess,
  handleApiError,
} from "@/lib/apiResponse";

export async function GET() {
  await connection();

  try {
    const categories = await getCategories();

    return apiSuccess(categories);
  } catch (error: unknown) {
    return handleApiError(
      "GET /api/categories",
      error,
    );
  }
}
