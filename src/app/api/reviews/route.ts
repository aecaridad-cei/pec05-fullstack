import { apiResponse } from "@/lib/api-response";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateReviewInput } from "@/lib/review-validation";

function escapeSearchTerm(value: string): string {
  const escaped = value.replace(/[\\%_]/g, "\\$&").replace(/"/g, '\\"');
  return `"%${escaped}%"`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const platform = url.searchParams.get("platform")?.trim();
  const search = url.searchParams.get("search")?.trim();
  const publishedParam = url.searchParams.get("published");

  if (
    publishedParam !== null &&
    publishedParam !== "true" &&
    publishedParam !== "false"
  ) {
    return apiResponse(null, "El filtro \"published\" debe ser true o false.", 400);
  }

  try {
    const supabase = createSupabaseServerClient();
    let query = supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (platform) {
      query = query.eq("platform", platform);
    }
    if (search) {
      const term = escapeSearchTerm(search);
      query = query.or(
        `title.ilike.${term},game_title.ilike.${term},genre.ilike.${term},summary.ilike.${term},content.ilike.${term}`,
      );
    }
    if (publishedParam !== null) {
      query = query.eq("published", publishedParam === "true");
    }

    const { data, error } = await query;
    if (error) {
      console.error("GET /api/reviews failed:", error.message);
      return apiResponse(null, "No se pudieron cargar las reseñas.", 500);
    }

    return apiResponse(data ?? [], null);
  } catch (error) {
    console.error("GET /api/reviews failed:", error);
    return apiResponse(null, "No se pudieron cargar las reseñas.", 500);
  }
}

export async function POST(request: Request) {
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
}
