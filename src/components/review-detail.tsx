"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Pencil, Star, Trash2 } from "lucide-react";
import { deleteReview, fetchReview } from "@/lib/reviews-api";
import type { Review } from "@/types/review";
import { ReviewModal } from "@/components/review-modal";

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
    const confirmed = window.confirm(
      `¿Seguro que quieres eliminar la reseña "${review.title}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;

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
            <span>{review.platform}</span><span>{review.genre}</span>
            {!review.published && <span className="draft-tag">Borrador</span>}
          </div>
          <p className="eyebrow">{review.game_title}</p>
          <h1>{review.title}</h1>
          <p className="detail-summary">{review.summary}</p>
          <div className="detail-meta">
            <span className="rating"><Star aria-hidden="true" fill="currentColor" size={17} /> {review.rating.toFixed(1)} / 10</span>
            <span><CalendarDays aria-hidden="true" size={16} /> {new Date(review.created_at).toLocaleDateString("es-ES", { timeZone: "UTC" })}</span>
          </div>
          <div className="detail-actions">
            <button className="button button-quiet" onClick={() => setEditing(true)} type="button">
              <Pencil size={16} /> Editar reseña
            </button>
            <button className="button button-danger" disabled={deleting} onClick={handleDelete} type="button">
              <Trash2 size={16} /> {deleting ? "Eliminando..." : "Eliminar"}
            </button>
          </div>
        </header>
        {review.cover_url && (
          <div className="detail-cover">
            <Image
              alt={`Portada de ${review.game_title}`}
              className="detail-cover-image"
              height={650}
              src={review.cover_url}
              unoptimized
              width={1400}
            />
          </div>
        )}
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
    </main>
  );
}
