import type { ApiResponse } from "@/types/review";

export function apiResponse<T>(
  data: T | null,
  error: string | null,
  status = 200,
) {
  const body: ApiResponse<T> = { data, error };
  return Response.json(body, { status });
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
