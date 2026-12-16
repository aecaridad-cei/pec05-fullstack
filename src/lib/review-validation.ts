import type { CreateReviewInput, Review, ReviewType } from "@/types/review";
import { isRecord } from "@/lib/api-response";

export type ReviewInputResult =
  | { success: true; data: CreateReviewInput }
  | { success: false; error: string };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

const reviewTypes: ReviewType[] = ["Análisis", "Primeras horas", "Guía", "Opinión"];

export function validateReviewInput(value: unknown): ReviewInputResult {
  if (!isRecord(value)) {
    return { success: false, error: "El cuerpo debe ser un objeto JSON." };
  }

  const title = value.title;
  const gameTitle = value.game_title;
  const platform = value.platform;
  const genre = value.genre;
  const summary = value.summary;
  const content = value.content;
  if (!isNonEmptyString(title)) {
    return { success: false, error: 'El campo "title" es obligatorio.' };
  }
  if (!isNonEmptyString(gameTitle)) {
    return { success: false, error: 'El campo "game_title" es obligatorio.' };
  }
  if (!isNonEmptyString(platform)) {
    return { success: false, error: 'El campo "platform" es obligatorio.' };
  }
  if (!isNonEmptyString(genre)) {
    return { success: false, error: 'El campo "genre" es obligatorio.' };
  }
  if (!isNonEmptyString(summary)) {
    return { success: false, error: 'El campo "summary" es obligatorio.' };
  }
  if (!isNonEmptyString(content)) {
    return { success: false, error: 'El campo "content" es obligatorio.' };
  }

  const rating = value.rating;
  if (
    typeof rating !== "number" ||
    !Number.isFinite(rating) ||
    rating < 0 ||
    rating > 10
  ) {
    return {
      success: false,
      error: "El campo \"rating\" debe ser un número entre 0 y 10.",
    };
  }

  if (value.likes !== undefined && value.likes !== 0) {
    return {
      success: false,
      error: 'El campo "likes" debe omitirse o ser 0 al crear una reseña.',
    };
  }

  const reviewType = value.review_type ?? "Análisis";
  if (
    typeof reviewType !== "string" ||
    !reviewTypes.includes(reviewType as ReviewType)
  ) {
    return {
      success: false,
      error: 'El campo "review_type" debe ser Análisis, Primeras horas, Guía u Opinión.',
    };
  }

  const coverUrl = value.cover_url;
  let normalizedCoverUrl: string | null | undefined;
  if (coverUrl !== undefined) {
    if (coverUrl !== null && typeof coverUrl !== "string") {
      return {
        success: false,
        error: "El campo \"cover_url\" debe ser texto o null.",
      };
    }
    normalizedCoverUrl =
      typeof coverUrl === "string" ? coverUrl.trim() || null : null;
  }

  const published = value.published;
  if (published !== undefined) {
    if (typeof published !== "boolean") {
      return {
        success: false,
        error: "El campo \"published\" debe ser true o false.",
      };
    }
  }

  const input: CreateReviewInput = {
    title: title.trim(),
    game_title: gameTitle.trim(),
    platform: platform.trim(),
    genre: genre.trim(),
    rating,
    review_type: reviewType as ReviewType,
    summary: summary.trim(),
    content: content.trim(),
  };
  if (normalizedCoverUrl !== undefined) {
    input.cover_url = normalizedCoverUrl;
  }
  if (published !== undefined) {
    input.published = published;
  }

  return { success: true, data: input };
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.game_title === "string" &&
    typeof value.platform === "string" &&
    typeof value.genre === "string" &&
    typeof value.rating === "number" &&
    typeof value.review_type === "string" &&
    reviewTypes.includes(value.review_type as ReviewType) &&
    typeof value.likes === "number" &&
    Number.isInteger(value.likes) &&
    typeof value.summary === "string" &&
    typeof value.content === "string" &&
    (typeof value.cover_url === "string" || value.cover_url === null) &&
    typeof value.published === "boolean" &&
    typeof value.created_at === "string" &&
    typeof value.updated_at === "string"
  );
}
