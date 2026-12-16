import type { ApiResponse } from "@/types/review";

export function apiResponse<T>(
  data: T | null,
  error: string | null,
  status = 200,
  total?: number,
) {
  const body: ApiResponse<T> = total === undefined
    ? { data, error }
    : { data, error, total };
  return Response.json(body, { status });
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
