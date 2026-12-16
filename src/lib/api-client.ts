import { isRecord } from "@/lib/type-guards";

export interface ApiClientResult<T> {
  data: T;
  total?: number;
}

export async function requestApi<T>(
  endpoint: string,
  init: RequestInit,
  parseData: (value: unknown) => T | null,
): Promise<ApiClientResult<T>> {
  let response: Response;
  try {
    response = await fetch(endpoint, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error("No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.");
  }

  let text: string;
  try {
    text = await response.text();
  } catch {
    throw new Error(`${endpoint}: no se pudo leer la respuesta del servidor.`);
  }
  if (!text.trim()) {
    throw new Error(
      `${endpoint}: el servidor devolvió una respuesta vacía (HTTP ${response.status}).`,
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error(
      `${endpoint}: el servidor devolvió contenido no JSON (HTTP ${response.status}).`,
    );
  }

  if (!isRecord(payload)) {
    throw new Error(
      `${endpoint}: el servidor devolvió un JSON con formato inesperado (HTTP ${response.status}).`,
    );
  }

  if (typeof payload.error === "string") {
    throw new Error(payload.error);
  }
  if (!response.ok) {
    throw new Error(
      `${endpoint}: la solicitud falló con HTTP ${response.status}.`,
    );
  }
  if (!("data" in payload) || payload.error !== null) {
    throw new Error(
      `${endpoint}: la respuesta debe contener "data" y "error: null".`,
    );
  }

  const data = parseData(payload.data);
  if (data === null) {
    throw new Error(
      `${endpoint}: los datos no tienen la estructura esperada. Comprueba la respuesta de la API y el esquema aplicado en Supabase.`,
    );
  }

  if (
    payload.total !== undefined &&
    (typeof payload.total !== "number" ||
      !Number.isInteger(payload.total) ||
      payload.total < 0)
  ) {
    throw new Error(`${endpoint}: el campo "total" debe ser un entero no negativo.`);
  }

  return {
    data,
    ...(typeof payload.total === "number" ? { total: payload.total } : {}),
  };
}
