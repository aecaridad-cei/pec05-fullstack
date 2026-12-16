import { apiResponse } from "@/lib/api-response";
import { getSupabaseConfigError } from "@/lib/supabase/server";

type ApiHandler<Arguments extends unknown[]> = (
  ...arguments_: Arguments
) => Promise<Response>;

export function withApiError<Arguments extends unknown[]>(
  endpoint: string,
  handler: ApiHandler<Arguments>,
): ApiHandler<Arguments> {
  return async (...arguments_) => {
    try {
      const configError = getSupabaseConfigError();
      if (configError) {
        return apiResponse(null, configError, 500);
      }
      return await handler(...arguments_);
    } catch (error) {
      console.error(`${endpoint} failed unexpectedly:`, error);
      return apiResponse(
        null,
        "Se produjo un error interno. Inténtalo de nuevo más tarde.",
        500,
      );
    }
  };
}
