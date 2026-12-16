"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Pencil, Star, Trash2 } from "lucide-react";
import { deleteReview, fetchReview } from "@/lib/reviews-api";
import type { Review } from "@/types/review";
import { ReviewModal } from "@/components/review-modal";
import { CoverArt } from "@/components/cover-art";
import { ReviewLikeButton } from "@/components/review-like-button";

interface ReviewDetailProps {
  id: string;
}

export function ReviewDetail({ id }: ReviewDetailProps) {
  const router = useRouter();
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void fetchReview(id, controller.signal)
      .then(setReview)
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "No se pudo cargar la reseña.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  async function handleDelete() {
    if (!review) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteReview(review.id);
      router.push("/reviews");
      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "No se pudo eliminar la reseña.",
      );
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (loading) {
    return <div aria-label="Cargando reseña" className="detail-loading" role="status" />;
  }

  if (error || !review) {
    return (
      <main className="shell detail-message">
        <Link className="back-link" href="/reviews"><ArrowLeft size={16} /> Volver a reseñas</Link>
        <div className="error-panel" role="alert">
          <h1>No se pudo abrir esta reseña</h1>
          <p>{error ?? "No se encontró la reseña solicitada."}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="shell detail-page">
      <Link className="back-link" href="/reviews"><ArrowLeft size={16} /> Todas las reseñas</Link>
      <article>
        <header className="detail-heading">
          <div className="detail-tags">
            <span>{review.platform}</span><span>{review.genre}</span><span>{review.review_type}</span>
            {!review.published && <span className="draft-tag">Borrador</span>}
          </div>
          <p className="eyebrow">{review.game_title}</p>
          <h1>{review.title}</h1>
          <p className="detail-summary">{review.summary}</p>
          <div className="detail-meta">
            <span className="rating"><Star aria-hidden="true" fill="currentColor" size={17} /> {review.rating.toFixed(1)} / 10</span>
            <span><CalendarDays aria-hidden="true" size={16} /> Creada {new Date(review.created_at).toLocaleDateString("es-ES", { timeZone: "UTC" })}</span>
            <span><CalendarDays aria-hidden="true" size={16} /> Editada {new Date(review.updated_at).toLocaleDateString("es-ES", { timeZone: "UTC" })}</span>
          </div>
          <div className="detail-actions">
            <ReviewLikeButton
              id={review.id}
              likes={review.likes}
              onUpdated={(likes) => setReview((current) => current ? { ...current, likes } : current)}
            />
            <button className="button button-quiet" onClick={() => setEditing(true)} type="button">
              <Pencil size={16} /> Editar reseña
            </button>
            <button className="button button-danger" disabled={deleting} onClick={() => setConfirmDelete(true)} type="button">
              <Trash2 size={16} /> Eliminar
            </button>
          </div>
        </header>
        <CoverArt
          alt={`Portada de ${review.game_title}`}
          className="detail-cover"
          gameTitle={review.game_title}
          src={review.cover_url}
        />
        <div className="detail-content">
          {review.content.split(/\n{2,}/).map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 12)}`}>{paragraph}</p>
          ))}
        </div>
      </article>
      {editing && (
        <ReviewModal
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setReview(updated);
            setEditing(false);
          }}
          review={review}
        />
      )}
      {confirmDelete && (
        <div className="modal-backdrop" onClick={(event) => {
          if (event.target === event.currentTarget && !deleting) setConfirmDelete(false);
        }}>
          <section aria-labelledby="delete-title" aria-modal="true" className="confirm-dialog" role="dialog">
            <p className="eyebrow">RESPAWN / CONFIRMACIÓN</p>
            <h2 id="delete-title">¿Eliminar esta reseña?</h2>
            <p>Se borrará “{review.title}”. Esta acción no se puede deshacer.</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="modal-actions">
              <button className="button button-quiet" disabled={deleting} onClick={() => setConfirmDelete(false)} type="button">
                Cancelar
              </button>
              <button className="button button-danger" disabled={deleting} onClick={() => void handleDelete()} type="button">
                <Trash2 size={16} /> {deleting ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
