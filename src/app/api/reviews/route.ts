import { apiResponse } from "@/lib/api-response";
import { withApiError } from "@/lib/api-route";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateReviewInput } from "@/lib/review-validation";
import type { ReviewSort, ReviewType } from "@/types/review";

const reviewTypes: ReviewType[] = ["Análisis", "Primeras horas", "Guía", "Opinión"];
const reviewSorts: ReviewSort[] = ["newest", "rating_desc", "title_asc"];

function escapeSearchTerm(value: string): string {
  const escaped = value.replace(/[\\%_]/g, "\\$&").replace(/"/g, '\\"');
  return `"%${escaped}%"`;
}

export const GET = withApiError("GET /api/reviews", async (request: Request) => {
  const url = new URL(request.url);
  const platform = url.searchParams.get("platform")?.trim();
  const search = url.searchParams.get("search")?.trim();
  const publishedParam = url.searchParams.get("published");
  const reviewType = url.searchParams.get("review_type")?.trim();
  const sortParam = url.searchParams.get("sort") ?? "newest";

  if (
    publishedParam !== null &&
    publishedParam !== "true" &&
    publishedParam !== "false"
  ) {
    return apiResponse(null, "El filtro \"published\" debe ser true o false.", 400);
  }
  if (reviewType && !reviewTypes.includes(reviewType as ReviewType)) {
    return apiResponse(null, 'El filtro "review_type" no es válido.', 400);
  }
  if (!reviewSorts.includes(sortParam as ReviewSort)) {
    return apiResponse(null, 'El parámetro "sort" debe ser newest, rating_desc o title_asc.', 400);
  }

  try {
    const supabase = createSupabaseServerClient();
    const [{ count, error: countError }, { data, error }] = await Promise.all([
      supabase.from("reviews").select("id", { count: "exact", head: true }),
      (() => {
        let query = supabase.from("reviews").select("*");
        if (platform) query = query.eq("platform", platform);
        if (search) {
          const term = escapeSearchTerm(search);
          query = query.or(
            `title.ilike.${term},game_title.ilike.${term},genre.ilike.${term},summary.ilike.${term},content.ilike.${term}`,
          );
        }
        if (publishedParam !== null) {
          query = query.eq("published", publishedParam === "true");
        }
        if (reviewType) query = query.eq("review_type", reviewType as ReviewType);
        if (sortParam === "rating_desc") {
          query = query.order("rating", { ascending: false });
        } else if (sortParam === "title_asc") {
          query = query.order("title", { ascending: true });
        } else {
          query = query.order("created_at", { ascending: false });
        }
        return query;
      })(),
    ]);
    if (error || countError) {
      console.error("GET /api/reviews failed:", error?.message ?? countError?.message);
      return apiResponse(null, "No se pudieron cargar las reseñas.", 500);
    }

    return apiResponse(data ?? [], null, 200, count ?? 0);
  } catch (error) {
    console.error("GET /api/reviews failed:", error);
    return apiResponse(null, "No se pudieron cargar las reseñas.", 500);
  }
});

export const POST = withApiError("POST /api/reviews", async (request: Request) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiResponse(null, "El cuerpo de la solicitud debe ser JSON válido.", 400);
  }

  const validation = validateReviewInput(body);
  if (!validation.success) {
    return apiResponse(null, validation.error, 400);
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("reviews")
      .insert(validation.data)
      .select("*")
      .single();

    if (error || !data) {
      console.error("POST /api/reviews failed:", error?.message ?? "No row returned");
      return apiResponse(null, "No se pudo crear la reseña.", 500);
    }

    return apiResponse(data, null, 201);
  } catch (error) {
    console.error("POST /api/reviews failed:", error);
    return apiResponse(null, "No se pudo crear la reseña.", 500);
  }
});
