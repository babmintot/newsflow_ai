export type UserRole = 'reader' | 'admin' | 'analyst';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'reader' | 'admin' | 'analyst';
  created_at: string;
  last_login_at: string | null;
}

export interface UserCreate {
  username: string;
  email: string;
  password_hash: string;
  role?: 'reader' | 'admin' | 'analyst';
}

export interface UserUpdate {
  username?: string;
  email?: string;
  password_hash?: string;
  role?: 'reader' | 'admin' | 'analyst';
}

export interface UserListParams {
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  role?: string;
  created_after?: string;    // ← ДОБАВЛЕНО
  created_before?: string;   // ← ДОБАВЛЕНО
}