import { apiResponse } from "@/lib/api-response";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateReviewInput } from "@/lib/review-validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getValidId(context: RouteContext): Promise<string | null> {
  const { id } = await context.params;
  return uuidPattern.test(id) ? id : null;
}

export async function GET(_request: Request, context: RouteContext) {
  const id = await getValidId(context);
  if (!id) {
    return apiResponse(null, "El identificador debe ser un UUID válido.", 400);
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error(`GET /api/reviews/${id} failed:`, error.message);
      return apiResponse(null, "No se pudo cargar la reseña.", 500);
    }
    if (!data) {
      return apiResponse(null, "No se encontró la reseña.", 404);
    }

    return apiResponse(data, null);
  } catch (error) {
    console.error(`GET /api/reviews/${id} failed:`, error);
    return apiResponse(null, "No se pudo cargar la reseña.", 500);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const id = await getValidId(context);
  if (!id) {
    return apiResponse(null, "El identificador debe ser un UUID válido.", 400);
  }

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
      .update({
        ...validation.data,
        cover_url: validation.data.cover_url ?? null,
        published: validation.data.published ?? true,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error(`PUT /api/reviews/${id} failed:`, error.message);
      return apiResponse(null, "No se pudo actualizar la reseña.", 500);
    }
    if (!data) {
      return apiResponse(null, "No se encontró la reseña.", 404);
    }

    return apiResponse(data, null);
  } catch (error) {
    console.error(`PUT /api/reviews/${id} failed:`, error);
    return apiResponse(null, "No se pudo actualizar la reseña.", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const id = await getValidId(context);
  if (!id) {
    return apiResponse(null, "El identificador debe ser un UUID válido.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiResponse(null, "El cuerpo de la solicitud debe ser JSON válido.", 400);
  }
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return apiResponse(null, "El cuerpo debe ser un objeto JSON.", 400);
  }

  const input = body as Record<string, unknown>;
  if (
    (input.action !== undefined && input.action !== "like") ||
    (input.action !== "like" && typeof input.published !== "boolean")
  ) {
    return apiResponse(null, 'Usa { "action": "like" } o un valor booleano en "published".', 400);
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } =
      input.action === "like"
        ? await supabase.rpc("increment_review_likes", { review_id: id }).maybeSingle()
        : await supabase
            .from("reviews")
            .update({ published: input.published as boolean })
            .eq("id", id)
            .select("*")
            .maybeSingle();

    if (error) {
      console.error(`PATCH /api/reviews/${id} failed:`, error.message);
      return apiResponse(null, "No se pudo actualizar la reseña.", 500);
    }
    if (!data) {
      return apiResponse(null, "No se encontró la reseña.", 404);
    }

    return apiResponse(data, null);
  } catch (error) {
    console.error(`PATCH /api/reviews/${id} failed:`, error);
    return apiResponse(null, "No se pudo actualizar la reseña.", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const id = await getValidId(context);
  if (!id) {
    return apiResponse(null, "El identificador debe ser un UUID válido.", 400);
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error(`DELETE /api/reviews/${id} failed:`, error.message);
      return apiResponse(null, "No se pudo eliminar la reseña.", 500);
    }
    if (!data) {
      return apiResponse(null, "No se encontró la reseña.", 404);
    }

    return apiResponse({ id: data.id }, null);
  } catch (error) {
    console.error(`DELETE /api/reviews/${id} failed:`, error);
    return apiResponse(null, "No se pudo eliminar la reseña.", 500);
  }
}
