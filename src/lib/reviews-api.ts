import type { CreateReviewInput, Review, UpdateReviewInput } from "@/types/review";
import { isRecord } from "@/lib/api-response";
import { parseReview } from "@/lib/review-validation";

function getApiError(value: unknown): string {
  if (isRecord(value) && typeof value.error === "string") {
    return value.error;
  }
  return "La respuesta del servidor no tiene un formato válido.";
}

async function readResponse<T>(
  response: Response,
  parseData: (data: unknown) => T | null,
  endpoint: string,
): Promise<{ data: T; error: null }> {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("El servidor devolvió una respuesta JSON no válida.");
  }

  if (!isRecord(payload)) {
    throw new Error(`${endpoint}: el servidor devolvió un objeto JSON no válido (HTTP ${response.status}).`);
  }

  if (typeof payload.error === "string") {
    throw new Error(getApiError(payload));
  }

  if (!response.ok) {
    throw new Error(`${endpoint}: el servidor devolvió HTTP ${response.status} sin un mensaje de error válido.`);
  }

  if (!("data" in payload) || payload.error !== null) {
    throw new Error(`${endpoint}: la respuesta debe incluir "data" y "error: null".`);
  }
  const data = parseData(payload.data);
  if (data === null) {
    throw new Error(`${endpoint}: los datos no coinciden con el formato de reseña esperado. Comprueba el esquema aplicado en Supabase.`);
  }

  return { data, error: null };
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
  if (!isRecord(payload)) {
    throw new Error(`GET /api/reviews: el servidor devolvió un objeto JSON no válido (HTTP ${response.status}).`);
  }
  if (typeof payload.error === "string") throw new Error(getApiError(payload));
  if (!response.ok) {
    throw new Error(`GET /api/reviews: el servidor devolvió HTTP ${response.status} sin un mensaje de error válido.`);
  }
  if (payload.error !== null) {
    throw new Error('GET /api/reviews: la respuesta debe incluir "error: null".');
  }
  if (!Array.isArray(payload.data)) {
    throw new Error('GET /api/reviews: la propiedad "data" debe ser una lista.');
  }
  const reviews = payload.data.map(parseReview);
  if (reviews.some((review) => review === null)) {
    throw new Error("GET /api/reviews: una o más reseñas tienen campos inválidos. Revisa la respuesta de la API y el esquema de Supabase.");
  }
  const normalizedReviews = reviews.filter((review) => review !== null);
  const total = payload.total;
  if (total !== undefined && (typeof total !== "number" || !Number.isInteger(total) || total < 0)) {
    throw new Error('GET /api/reviews: la propiedad "total" debe ser un entero no negativo.');
  }
  return { reviews: normalizedReviews, total: typeof total === "number" ? total : normalizedReviews.length };
}

export async function fetchReview(
  id: string,
  signal?: AbortSignal,
): Promise<Review> {
  const response = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    cache: "no-store",
    signal,
  });
  const result = await readResponse(response, parseReview, `GET /api/reviews/${id}`);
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
  const result = await readResponse(response, parseReview, `${id ? "PUT" : "POST"} /api/reviews`);
  return result.data;
}

export async function deleteReview(id: string): Promise<void> {
  const response = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const result = await readResponse(
    response,
    (data) =>
      isRecord(data) && typeof data.id === "string"
        ? { id: data.id }
        : null,
    `DELETE /api/reviews/${id}`,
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
  const result = await readResponse(response, parseReview, `PATCH /api/reviews/${id}`);
  return result.data;
}
