export interface Badge {
  id: number;
  name: string;
  image: string;
  min_score: number;
  max_score: number;
  isactive: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BadgeFormValues {
  name: string;
  image: string;
  min_score: number;
  max_score: number;
  isactive?: boolean;
}
