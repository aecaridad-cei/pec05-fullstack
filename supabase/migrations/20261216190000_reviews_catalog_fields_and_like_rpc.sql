ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS review_type text NOT NULL DEFAULT 'Análisis',
  ADD COLUMN IF NOT EXISTS likes integer NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'reviews_review_type_check'
      AND conrelid = 'public.reviews'::regclass
  ) THEN
    ALTER TABLE public.reviews
      ADD CONSTRAINT reviews_review_type_check
      CHECK (review_type IN ('Análisis', 'Primeras horas', 'Guía', 'Opinión'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'reviews_likes_check'
      AND conrelid = 'public.reviews'::regclass
  ) THEN
    ALTER TABLE public.reviews
      ADD CONSTRAINT reviews_likes_check CHECK (likes >= 0);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.increment_review_likes(review_id uuid)
RETURNS SETOF public.reviews
LANGUAGE sql
SECURITY INVOKER
AS $$
  UPDATE public.reviews
  SET likes = likes + 1
  WHERE id = review_id
  RETURNING *;
$$;

GRANT EXECUTE ON FUNCTION public.increment_review_likes(uuid) TO anon;
