"use client";

import { useState } from "react";
import { patchReview } from "@/lib/reviews-api";

interface ReviewLikeButtonProps {
  id: string;
  likes: number;
  onUpdated?: (likes: number) => void;
}

export function ReviewLikeButton({ id, likes: initialLikes, onUpdated }: ReviewLikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLike() {
    if (pending) return;
    const previousLikes = likes;
    const optimisticLikes = previousLikes + 1;
    setLikes(optimisticLikes);
    setPending(true);
    setError(null);
    try {
      const updated = await patchReview(id, { action: "like" });
      setLikes(updated.likes);
      onUpdated?.(updated.likes);
    } catch (likeError) {
      setLikes(previousLikes);
      setError(likeError instanceof Error ? likeError.message : "No se pudo guardar el GG.");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="like-control">
      <button
        aria-label={`Dar GG. ${likes} likes`}
        className="button button-like"
        disabled={pending}
        onClick={handleLike}
        type="button"
      >
        ▲ GG ({likes})
      </button>
      {error && <span className="like-error" role="alert">{error}</span>}
    </span>
  );
}
