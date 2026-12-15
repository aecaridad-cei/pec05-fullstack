"use client";

import { useEffect, useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { deleteReview, fetchReviews } from "@/lib/reviews-api";
import type { Review } from "@/types/review";
import { ReviewCard } from "@/components/review-card";
import { ReviewModal } from "@/components/review-modal";

interface ReviewsExplorerProps {
  compact?: boolean;
}

export function ReviewsExplorer({ compact = false }: ReviewsExplorerProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("");
  const [published, setPublished] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editing, setEditing] = useState<Review | null>(null);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const filters = new URLSearchParams();
    if (platform) filters.set("platform", platform);
    if (search.trim()) filters.set("search", search.trim());
    if (published) filters.set("published", published);

    void fetchReviews(filters, controller.signal)
      .then(setReviews)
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
  }, [platform, published, refreshKey, search]);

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

  async function handleDelete(review: Review) {
    const confirmed = window.confirm(
      `¿Seguro que quieres eliminar la reseña "${review.title}"? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;

    setDeletingId(review.id);
    setError(null);
    setNotice(null);
    try {
      await deleteReview(review.id);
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
          <span className="visually-hidden">Filtrar por estado</span>
          <select onChange={(event) => changePublished(event.currentTarget.value)} value={published}>
            <option value="">Todos los estados</option>
            <option value="true">Publicadas</option>
            <option value="false">Borradores</option>
          </select>
        </label>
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
              onDelete={handleDelete}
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
    </section>
  );
}
