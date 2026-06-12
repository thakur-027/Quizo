export interface Quiz {
  id: number;
  title: string;
  description: string;
  teacher_id: number;
  created_at: string;
  updated_at: string;
}

export interface Teacher {
  id: number;
  username: string;
}

export interface ApiError {
  error: string;
}
