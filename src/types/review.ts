export interface Review {
  id: string;
  title: string;
  game_title: string;
  platform: string;
  genre: string;
  rating: number;
  summary: string;
  content: string;
  cover_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateReviewInput {
  title: string;
  game_title: string;
  platform: string;
  genre: string;
  rating: number;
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
  summary: string;
  content: string;
  cover_url?: string | null;
  published?: boolean;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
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
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
