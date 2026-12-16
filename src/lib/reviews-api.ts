import type { CreateReviewInput, Review, UpdateReviewInput } from "@/types/review";
import { requestApi } from "@/lib/api-client";
import { isRecord } from "@/lib/type-guards";
import { parseReview } from "@/lib/review-validation";

function parseReviewList(value: unknown): Review[] | null {
  if (!Array.isArray(value)) return null;
  const parsed = value.map(parseReview);
  if (parsed.some((review) => review === null)) return null;
  return parsed.filter((review): review is Review => review !== null);
}

export async function fetchReviews(
  filters: URLSearchParams,
  signal?: AbortSignal,
): Promise<{ reviews: Review[]; total: number }> {
  const query = filters.toString();
  const endpoint = `/api/reviews${query ? `?${query}` : ""}`;
  const result = await requestApi(
    endpoint,
    { cache: "no-store", signal },
    parseReviewList,
  );
  return {
    reviews: result.data,
    total: result.total ?? result.data.length,
  };
}

export async function fetchReview(
  id: string,
  signal?: AbortSignal,
): Promise<Review> {
  const endpoint = `/api/reviews/${encodeURIComponent(id)}`;
  const result = await requestApi(
    endpoint,
    { cache: "no-store", signal },
    parseReview,
  );
  return result.data;
}

export async function saveReview(
  input: CreateReviewInput | UpdateReviewInput,
  id?: string,
): Promise<Review> {
  const endpoint = id
    ? `/api/reviews/${encodeURIComponent(id)}`
    : "/api/reviews";
  const result = await requestApi(
    endpoint,
    {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
    parseReview,
  );
  return result.data;
}

export async function deleteReview(id: string): Promise<void> {
  const endpoint = `/api/reviews/${encodeURIComponent(id)}`;
  const result = await requestApi(
    endpoint,
    { method: "DELETE" },
    (value) =>
      isRecord(value) && typeof value.id === "string"
        ? { id: value.id }
        : null,
  );
  if (result.data.id !== id) {
    throw new Error("El servidor confirmó el borrado de otra reseña.");
  }
}

export async function patchReview(
  id: string,
  input: { action: "like" } | { published: boolean },
): Promise<Review> {
  const endpoint = `/api/reviews/${encodeURIComponent(id)}`;
  const result = await requestApi(
    endpoint,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
    parseReview,
  );
  return result.data;
}
