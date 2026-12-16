"use client";

import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { saveReview } from "@/lib/reviews-api";
import type { Review, ReviewType } from "@/types/review";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { CoverArt } from "@/components/cover-art";

interface ReviewFormState {
  title: string;
  game_title: string;
  platform: string;
  genre: string;
  rating: string;
  review_type: ReviewType;
  summary: string;
  content: string;
  cover_url: string;
  published: boolean;
}

interface ReviewModalProps {
  review: Review | null;
  onClose: () => void;
  onSaved: (review: Review) => void | Promise<void>;
}

function formValues(review: Review | null): ReviewFormState {
  return {
    title: review?.title ?? "",
    game_title: review?.game_title ?? "",
    platform: review?.platform ?? "",
    genre: review?.genre ?? "",
    rating: review ? String(review.rating) : "",
    review_type: review?.review_type ?? "Análisis",
    summary: review?.summary ?? "",
    content: review?.content ?? "",
    cover_url: review?.cover_url ?? "",
    published: review?.published ?? true,
  };
}

export function ReviewModal({ review, onClose, onSaved }: ReviewModalProps) {
  const [values, setValues] = useState(() => formValues(review));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function update<Key extends keyof ReviewFormState>(
    key: Key,
    value: ReviewFormState[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const saved = await saveReview(
        {
          title: values.title.trim(),
          game_title: values.game_title.trim(),
          platform: values.platform.trim(),
          genre: values.genre.trim(),
          rating: Number(values.rating),
          review_type: values.review_type,
          summary: values.summary.trim(),
          content: values.content.trim(),
          cover_url: values.cover_url.trim() || null,
          published: values.published,
        },
        review?.id,
      );
      await onSaved(saved);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar la reseña.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCoverUpload(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("El archivo debe ser JPG, PNG o WebP.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("La imagen no puede superar los 3 MB.");
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const filePath = `${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("review-covers")
        .upload(filePath, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      const { data } = supabase.storage.from("review-covers").getPublicUrl(filePath);
      update("cover_url", data.publicUrl);
      setPreviewUrl(null);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? `No se pudo subir la portada: ${uploadError.message}`
          : "No se pudo subir la portada.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="review-modal-title"
        aria-modal="true"
        className="review-modal"
        role="dialog"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">RESPAWN / EDITOR</p>
            <h2 id="review-modal-title">
              {review ? "Editar reseña" : "Nueva reseña"}
            </h2>
          </div>
          <button
            aria-label="Cerrar formulario"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </div>
        <form className="review-form" onSubmit={handleSubmit}>
          <label>
            Título de la reseña
            <input
              autoFocus
              maxLength={140}
              onChange={(event) => update("title", event.currentTarget.value)}
              required
              value={values.title}
            />
          </label>
          <div className="form-grid">
            <label>
              Videojuego
              <input
                maxLength={120}
                onChange={(event) => update("game_title", event.currentTarget.value)}
                required
                value={values.game_title}
              />
            </label>
            <label>
              Plataforma
              <input
                maxLength={80}
                onChange={(event) => update("platform", event.currentTarget.value)}
                placeholder="PC, PS5, Switch..."
                required
                value={values.platform}
              />
            </label>
            <label>
              Género
              <input
                maxLength={80}
                onChange={(event) => update("genre", event.currentTarget.value)}
                required
                value={values.genre}
              />
            </label>
            <label>
              Nota (0–10)
              <input
                max={10}
                min={0}
                onChange={(event) => update("rating", event.currentTarget.value)}
                required
                step={0.1}
                type="number"
                value={values.rating}
              />
            </label>
            <label>
              Formato
              <select
                onChange={(event) => update("review_type", event.currentTarget.value as ReviewType)}
                value={values.review_type}
              >
                <option>Análisis</option>
                <option>Primeras horas</option>
                <option>Guía</option>
                <option>Opinión</option>
              </select>
            </label>
          </div>
          <label>
            Resumen
            <textarea
              maxLength={280}
              onChange={(event) => update("summary", event.currentTarget.value)}
              required
              rows={2}
              value={values.summary}
            />
          </label>
          <label>
            Reseña completa
            <textarea
              onChange={(event) => update("content", event.currentTarget.value)}
              required
              rows={6}
              value={values.content}
            />
          </label>
          <label>
            URL externa de portada (opcional)
            <input
              onChange={(event) => {
                update("cover_url", event.currentTarget.value);
                setPreviewUrl(null);
              }}
              type="url"
              value={values.cover_url}
            />
          </label>
          <label>
            O subir archivo (JPG, PNG, WebP; máximo 3 MB)
            <input
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(event) => void handleCoverUpload(event.currentTarget.files?.[0])}
              type="file"
            />
          </label>
          {uploading && <p className="upload-status" role="status">Subiendo portada a Supabase Storage...</p>}
          <div className="cover-preview">
            <p className="form-label">Vista previa de portada</p>
            <CoverArt
              alt={`Vista previa de ${values.game_title || "la portada"}`}
              className="cover-art"
              gameTitle={values.game_title || "Respawn"}
              src={previewUrl ?? (values.cover_url || null)}
            />
          </div>
          <label className="checkbox-label">
            <input
              checked={values.published}
              onChange={(event) => update("published", event.currentTarget.checked)}
              type="checkbox"
            />
            Publicar esta reseña
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="button button-quiet" onClick={onClose} type="button">
              Cancelar
            </button>
            <button className="button button-primary" disabled={submitting || uploading} type="submit">
              {uploading ? "Subiendo portada..." : submitting ? "Guardando..." : review ? "Guardar cambios" : "Crear reseña"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
