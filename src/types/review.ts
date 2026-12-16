export interface Review {
  id: string;
  title: string;
  game_title: string;
  platform: string;
  genre: string;
  rating: number;
  review_type: ReviewType;
  likes: number;
  summary: string;
  content: string;
  cover_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export type ReviewType = "Análisis" | "Primeras horas" | "Guía" | "Opinión";
export type ReviewSort = "newest" | "rating_desc" | "title_asc";

export interface CreateReviewInput {
  title: string;
  game_title: string;
  platform: string;
  genre: string;
  rating: number;
  review_type?: ReviewType;
  summary: string;
  content: string;
  cover_url?: string | null;
  published?: boolean;
}

export interface UpdateReviewInput {
  title: string;
  game_title: string;
  platform: string;
  genre: string;
  rating: number;
  review_type?: ReviewType;
  summary: string;
  content: string;
  cover_url?: string | null;
  published?: boolean;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  total?: number;
}

export interface Database {
  public: {
    Tables: {
      reviews: {
        Row: {
          id: string;
          title: string;
          game_title: string;
          platform: string;
          genre: string;
          rating: number;
          review_type: ReviewType;
          likes: number;
          summary: string;
          content: string;
          cover_url: string | null;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          game_title: string;
          platform: string;
          genre: string;
          rating: number;
          review_type?: ReviewType;
          likes?: number;
          summary: string;
          content: string;
          cover_url?: string | null;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          game_title?: string;
          platform?: string;
          genre?: string;
          rating?: number;
          review_type?: ReviewType;
          likes?: number;
          summary?: string;
          content?: string;
          cover_url?: string | null;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_review_likes: {
        Args: { review_id: string };
        Returns: Review[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
