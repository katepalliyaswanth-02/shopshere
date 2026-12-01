
import "server-only";

import { NextResponse } from "next/server";

import type {
  ApiSuccess,
  ApiFailure,
  ApiErrorCode,
  ApiValidationIssue,
} from "@/types/api";

const responseHeaders = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

const errorStatusCodes: Record<
  ApiErrorCode,
  number
> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

export function apiSuccess<T>(
  data: T,
) {
  const response: ApiSuccess<T> = {
    success: true,
    data,
  };

  return NextResponse.json(response, {
    status: 200,
    headers: responseHeaders,
  });
}

export function apiError(
  code: ApiErrorCode,
  message: string,
  details?: readonly ApiValidationIssue[],
) {
  const response: ApiFailure = {
    success: false,

    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  };

  return NextResponse.json(response, {
    status: errorStatusCodes[code],
    headers: responseHeaders,
  });
}

export function handleApiError(
  context: string,
  error: unknown,
) {
  console.error(
    `[ShopSphere API] ${context}`,
    error,
  );

  return apiError(
    "INTERNAL_SERVER_ERROR",
    "An unexpected server error occurred.",
  );
}
