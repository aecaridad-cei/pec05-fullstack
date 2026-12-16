import type { CreateReviewInput, Review, UpdateReviewInput } from "@/types/review";
import { isRecord } from "@/lib/api-response";
import { isReview } from "@/lib/review-validation";

function getApiError(value: unknown): string {
  if (isRecord(value) && typeof value.error === "string") {
    return value.error;
  }
  return "La respuesta del servidor no tiene un formato válido.";
}

async function readResponse<T>(
  response: Response,
  isExpectedData: (data: unknown) => data is T,
): Promise<{ data: T; error: null }> {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("El servidor devolvió una respuesta JSON no válida.");
  }

  if (!isRecord(payload)) {
    throw new Error("La respuesta del servidor no tiene un formato válido.");
  }

  if (!response.ok || typeof payload.error === "string") {
    throw new Error(getApiError(payload));
  }

  if (payload.error !== null || !isExpectedData(payload.data)) {
    throw new Error("La respuesta del servidor no tiene un formato válido.");
  }

  return { data: payload.data, error: null };
}

export async function fetchReviews(
  filters: URLSearchParams,
  signal?: AbortSignal,
): Promise<{ reviews: Review[]; total: number }> {
  const query = filters.toString();
  const response = await fetch(`/api/reviews${query ? `?${query}` : ""}`, {
    cache: "no-store",
    signal,
  });
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("El servidor devolvió una respuesta JSON no válida.");
  }
  if (!isRecord(payload)) throw new Error("La respuesta del servidor no tiene un formato válido.");
  if (!response.ok || typeof payload.error === "string") throw new Error(getApiError(payload));
  if (
    payload.error !== null ||
    !Array.isArray(payload.data) ||
    !payload.data.every((item) => isReview(item)) ||
    typeof payload.total !== "number"
  ) {
    throw new Error("La respuesta del servidor no tiene un formato válido.");
  }
  return { reviews: payload.data, total: payload.total };
}

export async function fetchReview(
  id: string,
  signal?: AbortSignal,
): Promise<Review> {
  const response = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    cache: "no-store",
    signal,
  });
  const result = await readResponse(response, isReview);
  return result.data;
}

export async function saveReview(
  input: CreateReviewInput | UpdateReviewInput,
  id?: string,
): Promise<Review> {
  const response = await fetch(
    id ? `/api/reviews/${encodeURIComponent(id)}` : "/api/reviews",
    {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
  const result = await readResponse(response, isReview);
  return result.data;
}

export async function deleteReview(id: string): Promise<void> {
  const response = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const result = await readResponse(
    response,
    (data): data is { id: string } =>
      isRecord(data) && typeof data.id === "string",
  );
  if (result.data.id !== id) {
    throw new Error("El servidor confirmó el borrado de otra reseña.");
  }
}

export async function patchReview(
  id: string,
  input: { action: "like" } | { published: boolean },
): Promise<Review> {
  const response = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const result = await readResponse(response, isReview);
  return result.data;
}
