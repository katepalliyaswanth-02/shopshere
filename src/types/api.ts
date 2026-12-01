
export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "INTERNAL_SERVER_ERROR";

export type ApiValidationIssue = {
  readonly field: string;
  readonly message: string;
};

export type ApiSuccess<T> = {
  readonly success: true;
  readonly data: T;
};

export type ApiFailure = {
  readonly success: false;
  readonly error: {
    readonly code: ApiErrorCode;
    readonly message: string;
    readonly details?: readonly ApiValidationIssue[];
  };
};

export type ApiResponse<T> =
  | ApiSuccess<T>
  | ApiFailure;

export type PaginationMeta = {
  readonly page: number;
  readonly limit: number;
  readonly totalResults: number;
  readonly totalPages: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
};

export type PaginatedData<T> = {
  readonly items: readonly T[];
  readonly pagination: PaginationMeta;
};
