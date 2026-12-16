"use client";

import { useEffect, useState } from "react";
import { Plus, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { deleteReview, fetchReviews } from "@/lib/reviews-api";
import type { Review } from "@/types/review";
import { ReviewCard } from "@/components/review-card";
import { ReviewModal } from "@/components/review-modal";
import type { ReviewType, ReviewSort } from "@/types/review";

const reviewTypes: ReviewType[] = ["Análisis", "Primeras horas", "Guía", "Opinión"];

interface ReviewsExplorerProps {
  compact?: boolean;
}

export function ReviewsExplorer({ compact = false }: ReviewsExplorerProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("");
  const [published, setPublished] = useState("");
  const [reviewType, setReviewType] = useState("");
  const [sort, setSort] = useState<ReviewSort>("newest");
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editing, setEditing] = useState<Review | null>(null);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState<Review | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const filters = new URLSearchParams();
    if (platform) filters.set("platform", platform);
    if (search.trim()) filters.set("search", search.trim());
    if (published) filters.set("published", published);
    if (reviewType) filters.set("review_type", reviewType);
    filters.set("sort", sort);

    void fetchReviews(filters, controller.signal)
      .then(({ reviews: result, total: resultTotal }) => {
        setReviews(result);
        setTotal(resultTotal);
      })
      .catch((fetchError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "No se pudieron cargar las reseñas.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [platform, published, refreshKey, reviewType, search, sort]);

  function handleSaved() {
    setCreating(false);
    setEditing(null);
    setLoading(true);
    setError(null);
    setNotice("La reseña se guardó correctamente.");
    setRefreshKey((current) => current + 1);
  }

  function retryLoad() {
    setLoading(true);
    setError(null);
    setRefreshKey((key) => key + 1);
  }

  function changeSearch(value: string) {
    setLoading(true);
    setError(null);
    setSearch(value);
  }

  function changePlatform(value: string) {
    setLoading(true);
    setError(null);
    setPlatform(value);
  }

  function changePublished(value: string) {
    setLoading(true);
    setError(null);
    setPublished(value);
  }

  function clearFilters() {
    setSearch("");
    setPlatform("");
    setPublished("");
    setReviewType("");
    setSort("newest");
    setLoading(true);
    setError(null);
  }

  async function handleDelete(review: Review) {
    setDeletingId(review.id);
    setError(null);
    setNotice(null);
    try {
      await deleteReview(review.id);
      setConfirmingDelete(null);
      setLoading(true);
      setNotice("La reseña se eliminó correctamente.");
      setRefreshKey((current) => current + 1);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "No se pudo eliminar la reseña.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section aria-labelledby="reviews-title" className="reviews-section" id="latest-reviews">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span /> LA COMUNIDAD HA JUGADO</p>
          <h2 id="reviews-title">{compact ? "Últimas reseñas" : "Todas las reseñas"}</h2>
          <p className="section-copy">
            {compact
              ? "Análisis, notas y perspectivas para tu próxima partida."
              : "Encuentra tu próxima aventura o comparte tu propio análisis."}
          </p>
        </div>
        <button
          className="button button-primary"
          onClick={() => {
            setNotice(null);
            setCreating(true);
          }}
          type="button"
        >
          <Plus aria-hidden="true" size={17} /> Añadir reseña
        </button>
      </div>

      <div className="filters-panel">
        <label className="search-field">
          <Search aria-hidden="true" size={18} />
          <span className="visually-hidden">Buscar reseñas</span>
          <input
            onChange={(event) => changeSearch(event.currentTarget.value)}
            placeholder="Buscar juego, reseña o género..."
            type="search"
            value={search}
          />
        </label>
        <label className="select-field">
          <SlidersHorizontal aria-hidden="true" size={16} />
          <span className="visually-hidden">Filtrar por plataforma</span>
          <select onChange={(event) => changePlatform(event.currentTarget.value)} value={platform}>
            <option value="">Todas las plataformas</option>
            <option value="PC">PC</option>
            <option value="PS5">PlayStation 5</option>
            <option value="Xbox">Xbox</option>
            <option value="Switch">Nintendo Switch</option>
            <option value="Multiplataforma">Multiplataforma</option>
          </select>
        </label>
        <label className="select-field">
          <span className="visually-hidden">Filtrar por formato</span>
          <select onChange={(event) => {
            setLoading(true);
            setReviewType(event.currentTarget.value);
          }} value={reviewType}>
            <option value="">Todos los formatos</option>
            {reviewTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label className="select-field">
          <span className="visually-hidden">Ordenar reseñas</span>
          <select onChange={(event) => {
            setLoading(true);
            setSort(event.currentTarget.value as ReviewSort);
          }} value={sort}>
            <option value="newest">Más recientes</option>
            <option value="rating_desc">Mejor puntuación</option>
            <option value="title_asc">Título A–Z</option>
          </select>
        </label>
        <label className="select-field">
          <span className="visually-hidden">Filtrar por estado</span>
          <select onChange={(event) => changePublished(event.currentTarget.value)} value={published}>
            <option value="">Todos los estados</option>
            <option value="true">Publicadas</option>
            <option value="false">Borradores</option>
          </select>
        </label>
      </div>

      <div className="results-toolbar">
        <p className="results-counter" aria-live="polite">
          MOSTRANDO <strong>{loading ? "…" : reviews.length}</strong> DE <strong>{total}</strong> RESEÑAS
        </p>
        <button className="button button-quiet clear-filters" onClick={clearFilters} type="button">
          Limpiar filtros
        </button>
      </div>
      {notice && <p className="status-note" role="status">{notice}</p>}
      {error && (
        <div className="error-panel" role="alert">
          <p>{error}</p>
          <button className="button button-quiet" onClick={retryLoad} type="button">
            Reintentar
          </button>
        </div>
      )}
      {loading ? (
        <div aria-label="Cargando reseñas" className="loading-grid" role="status">
          <span /><span /><span />
        </div>
      ) : reviews.length > 0 ? (
        <div className="reviews-grid">
          {reviews.map((review) => (
            <ReviewCard
              deleting={deletingId === review.id}
              key={review.id}
              onDelete={setConfirmingDelete}
              onEdit={(selected) => {
                setNotice(null);
                setEditing(selected);
              }}
              review={review}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span aria-hidden="true" className="empty-mark">R.</span>
          <h3>{error ? "No se ha podido cargar el catálogo" : "Todavía no hay reseñas"}</h3>
          <p>
            {error
              ? "Comprueba la conexión con Supabase y vuelve a intentarlo."
              : "Sé la primera persona en compartir una opinión con la comunidad."}
          </p>
        </div>
      )}

      {(creating || editing) && (
        <ReviewModal
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={handleSaved}
          review={editing}
        />
      )}
      {confirmingDelete && (
        <div className="modal-backdrop" onClick={(event) => {
          if (event.target === event.currentTarget && !deletingId) setConfirmingDelete(null);
        }}>
          <section aria-labelledby="delete-review-title" aria-modal="true" className="confirm-dialog" role="dialog">
            <p className="eyebrow">RESPAWN / CONFIRMACIÓN</p>
            <h2 id="delete-review-title">¿Eliminar esta reseña?</h2>
            <p>Se borrará “{confirmingDelete.title}”. Esta acción no se puede deshacer.</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="modal-actions">
              <button className="button button-quiet" disabled={Boolean(deletingId)} onClick={() => setConfirmingDelete(null)} type="button">
                Cancelar
              </button>
              <button className="button button-danger" disabled={Boolean(deletingId)} onClick={() => void handleDelete(confirmingDelete)} type="button">
                <Trash2 aria-hidden="true" size={16} /> {deletingId ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
