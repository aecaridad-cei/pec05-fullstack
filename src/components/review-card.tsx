"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Pencil, Star, Trash2 } from "lucide-react";
import type { Review } from "@/types/review";

interface ReviewCardProps {
  review: Review;
  onEdit: (review: Review) => void;
  onDelete: (review: Review) => void;
  deleting: boolean;
}

export function ReviewCard({
  review,
  onEdit,
  onDelete,
  deleting,
}: ReviewCardProps) {
  return (
    <article className="review-card">
      <Link
        aria-label={`Leer reseña: ${review.title}`}
        className="card-cover"
        href={`/reviews/${review.id}`}
      >
        {review.cover_url ? (
          <Image
            alt={`Portada de ${review.game_title}`}
            className="cover-image"
            height={420}
            src={review.cover_url}
            unoptimized
            width={700}
          />
        ) : (
          <span aria-hidden="true" className="cover-placeholder">
            {review.game_title.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="cover-platform">{review.platform}</span>
        {!review.published && <span className="cover-draft">Borrador</span>}
      </Link>
      <div className="card-body">
        <div className="card-meta">
          <span>{review.genre}</span>
          <span className="rating"><Star aria-hidden="true" size={14} fill="currentColor" /> {review.rating.toFixed(1)}</span>
        </div>
        <p className="game-title">{review.game_title}</p>
        <h3><Link href={`/reviews/${review.id}`}>{review.title}</Link></h3>
        <p className="card-summary">{review.summary}</p>
        <div className="card-footer">
          <Link className="read-link" href={`/reviews/${review.id}`}>
            Leer reseña <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
          <div className="card-actions">
            <button
              aria-label={`Editar ${review.title}`}
              className="icon-button"
              onClick={() => onEdit(review)}
              type="button"
            >
              <Pencil aria-hidden="true" size={16} />
            </button>
            <button
              aria-label={`Eliminar ${review.title}`}
              className="icon-button danger-icon"
              disabled={deleting}
              onClick={() => onDelete(review)}
              type="button"
            >
              <Trash2 aria-hidden="true" size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
