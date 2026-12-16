import { apiResponse } from "@/lib/api-response";
import { withApiError } from "@/lib/api-route";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateReviewInput } from "@/lib/review-validation";
import type { Review } from "@/types/review";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getValidId(context: RouteContext): Promise<string | null> {
  const { id } = await context.params;
  return uuidPattern.test(id) ? id : null;
}

export const GET = withApiError("GET /api/reviews/[id]", async (_request: Request, context: RouteContext) => {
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
});

export const PUT = withApiError("PUT /api/reviews/[id]", async (request: Request, context: RouteContext) => {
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
});

export const PATCH = withApiError("PATCH /api/reviews/[id]", async (request: Request, context: RouteContext) => {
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
    let data: Review | null = null;
    let error: { code: string; message: string } | null = null;
    if (input.action === "like") {
      const rpcResult = await supabase
        .rpc("increment_review_likes", { review_id: id })
        .maybeSingle();

      data = rpcResult.data;
      error = rpcResult.error;
      const missingRpc =
        error?.code === "PGRST202" ||
        error?.code === "42883" ||
        /could not find the function|function .* does not exist/i.test(error?.message ?? "");

      if (missingRpc) {
        const { data: current, error: readError } = await supabase
          .from("reviews")
          .select("likes")
          .eq("id", id)
          .maybeSingle();
        if (readError) {
          console.error(`PATCH /api/reviews/${id} likes fallback read failed:`, readError.message);
          return apiResponse(
            null,
            readError.code === "42703" || readError.code === "PGRST204"
              ? "Falta la columna likes en Supabase. Aplica la migración de supabase/schema.sql."
              : "No se pudo leer el contador GG de la reseña.",
            500,
          );
        }
        if (!current) {
          return apiResponse(null, "No se encontró la reseña.", 404);
        }

        const { data: updated, error: updateError } = await supabase
          .from("reviews")
          .update({ likes: current.likes + 1 })
          .eq("id", id)
          .select("*")
          .maybeSingle();
        data = updated;
        error = updateError;
      }
    } else {
      const updated = await supabase
        .from("reviews")
        .update({ published: input.published as boolean })
        .eq("id", id)
        .select("*")
        .maybeSingle();
      data = updated.data;
      error = updated.error;
    }

    if (error) {
      console.error(`PATCH /api/reviews/${id} failed:`, error.message);
      return apiResponse(
        null,
        error.code === "42703" || error.code === "PGRST204"
          ? "Falta una columna de la migración en Supabase. Aplica supabase/schema.sql."
          : "No se pudo actualizar la reseña.",
        500,
      );
    }
    if (!data) {
      return apiResponse(null, "No se encontró la reseña.", 404);
    }

    return apiResponse(data, null);
  } catch (error) {
    console.error(`PATCH /api/reviews/${id} failed:`, error);
    return apiResponse(null, "No se pudo actualizar la reseña.", 500);
  }
});

export const DELETE = withApiError("DELETE /api/reviews/[id]", async (_request: Request, context: RouteContext) => {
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
});
