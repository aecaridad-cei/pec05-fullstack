import type { ApiResponse } from "@/types/review";
import { NextResponse } from "next/server";

export function apiResponse<T>(
  data: T | null,
  error: string | null,
  status = 200,
  total?: number,
) {
  const body: ApiResponse<T> = total === undefined
    ? { data, error }
    : { data, error, total };
  return NextResponse.json(body, { status });
}
