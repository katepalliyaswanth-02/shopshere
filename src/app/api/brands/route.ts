
import { connection } from "next/server";

import {
  getBrands,
} from "@/services/brandService";

import {
  apiSuccess,
  handleApiError,
} from "@/lib/apiResponse";

export async function GET() {
  await connection();

  try {
    const brands = await getBrands();

    return apiSuccess(brands);
  } catch (error: unknown) {
    return handleApiError(
      "GET /api/brands",
      error,
    );
  }
}
