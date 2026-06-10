import { NextResponse } from "next/server";

/**
 * Typed API error envelope. Every error response from /api/* follows this
 * shape so the client can switch on `code` instead of parsing messages.
 */
export type ApiErrorCode =
  | "unauthorized"
  | "validation_error"
  | "not_found"
  | "free_limit_reached"
  | "rate_limited"
  | "openai_error"
  | "storage_error"
  | "database_error"
  | "internal_error";

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
  };
}

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  unauthorized: 401,
  validation_error: 400,
  not_found: 404,
  free_limit_reached: 402,
  rate_limited: 429,
  openai_error: 502,
  storage_error: 500,
  database_error: 500,
  internal_error: 500,
};

export function apiError(
  code: ApiErrorCode,
  message: string
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    { error: { code, message } },
    { status: STATUS_BY_CODE[code] }
  );
}

export function apiOk<T>(data: T): NextResponse<T> {
  return NextResponse.json(data);
}
